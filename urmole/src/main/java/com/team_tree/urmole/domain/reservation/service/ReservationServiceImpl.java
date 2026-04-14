package com.team_tree.urmole.domain.reservation.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import com.team_tree.urmole.domain.match.model.MatchScheduleStatus;
import com.team_tree.urmole.domain.payment.model.PaymentStatus;
import com.team_tree.urmole.domain.reservation.exception.ReservationRuntimeException;
import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.application.service.payment.TossPaymentService;
import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.domain.payment.service.interfaces.PaymentService;
import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.PaymentRepository;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.reservation.ReservationResponseDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReservationServiceImpl implements ReservationService {

    private final ReservationRepository reservationRepository;
    private final UsersRepository usersRepository;
    private final MatchScheduleRepository matchScheduleRepository;
    private final ScheduleSeatRepository scheduleSeatRepository;
    private final PaymentService paymentService;
    private final PaymentRepository paymentRepository;
    private final TossPaymentService tossPaymentService;
    
    @Qualifier("portoneV2Secret")
    private final String portoneV2Secret;


    // private static final int MAX_TICKETS_PER_MATCH = 4;

    @Override
    @Transactional
    public Reservation create(ReservationRequestDTO request) {
        UsersEntity user = usersRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("해당 유저를 찾을 수 없습니다."));

        MatchScheduleEntity matchSchedule = matchScheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new RuntimeException("해당 매치 스케쥴을 찾을 수 없습니다."));

        if (matchSchedule.getStatus() != MatchScheduleStatus.playBefore) {
            throw ReservationRuntimeException.INVALID_MATCH_STATUS();
        }

        long existingCount = scheduleSeatRepository.countByMatchScheduleIdAndUsersId(request.getScheduleId(), request.getUserId());
        // if (existingCount + request.getSeatIds().size() > MAX_TICKETS_PER_MATCH) {
        //     throw ReservationRuntimeException.EXCEEDED_MAX_TICKETS();
        // }

        List<ScheduleSeatEntity> scheduleSeats = scheduleSeatRepository.findByMatchScheduleIdAndSeatIdIn(request.getScheduleId(), request.getSeatIds());
        
        if (scheduleSeats.size() != request.getSeatIds().size()) {
            throw new RuntimeException("일부 좌석이 존재하지 않습니다.");
        }

        int totalAmount = 0;
        for (ScheduleSeatEntity ss : scheduleSeats) {
            if (ss.getReservation() != null) throw ReservationRuntimeException.ALREADY_RESERVED();
            totalAmount += ss.getSeat().getSection().getPrice();
        }

        String reservationCode = "KDHIT-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

        ReservationEntity reservationEntity = ReservationEntity.builder()
                .user(user)
                .matchScheduleEntity(matchSchedule)
                .reservation_code(reservationCode)
                .status(ReservationStatus.pending)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .total_amount(totalAmount) 
                .build();

        ReservationEntity savedReservation = reservationRepository.save(reservationEntity);

        for (ScheduleSeatEntity ss : scheduleSeats) {
            ss.setReservation(savedReservation);
            ss.setUsers(user);
        }
        scheduleSeatRepository.saveAll(scheduleSeats);

        paymentService.createPayment(savedReservation, totalAmount);

        return Reservation.fromEntity(savedReservation);
    }

    @Override
    @Transactional
    public Reservation confirmPaymentByCode(String reservationCode, Long userId, String impUid, String payMethod) {
        ReservationEntity reservation = reservationRepository.findByReservationCode(reservationCode)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);

        PaymentEntity payment = paymentRepository.findByReservation(reservation)
            .orElseThrow(() -> new RuntimeException("결제 정보를 찾을 수 없습니다."));

        String paymentCode = "HIT3-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

        if ("toss".equals(payMethod)) {
            // 토스 결제 승인 API 호출 (추가됨)
            tossPaymentService.approvePayment(impUid, reservationCode, (long) reservation.getTotal_amount());
            
            payment.completePayment(paymentCode, impUid, payMethod, LocalDateTime.now());
            reservation.setStatus(ReservationStatus.paid);
        } else {
            // PortOne V2 검증
            verifyPortOneV2(impUid, reservation.getTotal_amount());
            payment.completePayment(paymentCode, impUid, payMethod, LocalDateTime.now());
            reservation.setStatus(ReservationStatus.paid);
        }

        ReservationEntity savedReservation = reservationRepository.save(reservation);
        
        return Reservation.fromEntity(savedReservation);
    }

    private void verifyPortOneV2(String paymentId, int expectedAmount) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = "https://api.portone.io/payments/" + paymentId;
            
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "PortOne " + portoneV2Secret);

            HttpEntity<String> entity = new HttpEntity<>(headers);
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.GET, entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                Map<String, Object> amountMap = (Map<String, Object>) body.get("amount");
                int actualAmount = (int) amountMap.get("total");

                if (actualAmount != expectedAmount) {
                    log.error("[Payment] 금액 불일치 - 기대: {}, 실제: {}", expectedAmount, actualAmount);
                    throw new RuntimeException("결제 금액이 일치하지 않습니다.");
                }
                log.info("[Payment] 결제 검증 성공 - PaymentId: {}", paymentId);
            } else {
                throw new RuntimeException("포트원 API 응답 오류");
            }
        } catch (Exception e) {
            log.error("[Payment] 검증 실패: {}", e.getMessage());
            throw new RuntimeException("결제 검증 중 오류가 발생했습니다.");
        }
    }

    @Override
    @Transactional
    public Reservation confirmPayment(Long reservationId, Long userId, String impUid, String payMethod) {
        ReservationEntity reservation = reservationRepository.findById(reservationId)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);
        return confirmPaymentByCode(reservation.getReservation_code(), userId, impUid, payMethod);
    }

    @Override
    @Transactional
    public Reservation cancelReservation(Long reservationId, Long userId) {
        ReservationEntity reservation = reservationRepository.findById(reservationId)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);

        if (!reservation.getUser().getId().equals(userId)) {
            throw new RuntimeException("자신의 예약만 취소할 수 있습니다.");
        }

        // 취소 가능한 상태 체크 (이미 취소되었거나 환불된 경우 등 제외)
        if (reservation.getStatus() != ReservationStatus.pending && reservation.getStatus() != ReservationStatus.paid) {
            throw ReservationRuntimeException.CANNOT_CANCEL();
        }

        // 1. 예약 상태 변경
        reservation.setStatus(ReservationStatus.cancelled);
        reservation.setUpdatedAt(LocalDateTime.now());

        // 2. 연결된 좌석 해제
        List<ScheduleSeatEntity> linkedSeats = scheduleSeatRepository.findByReservation(reservation);
        for (ScheduleSeatEntity ss : linkedSeats) {
            ss.setReservation(null);
            ss.setUsers(null);
        }
        scheduleSeatRepository.saveAll(linkedSeats);

        return Reservation.fromEntity(reservationRepository.save(reservation));
    }

    @Override
    public List<Reservation> findByUserIdAndStatus(Long userId, ReservationStatus status) {
        return reservationRepository.findByUserIdAndStatus(userId, status).stream()
                .map(Reservation::fromEntity)
                .toList();
    }

    private void notifyReservation(Reservation reservation) {
        // 알림 서비스 연동을 위한 데이터 전송 Placeholder
        log.info("[Notification] 예약 정보 전송 - 유저 ID: {}, 예약 코드: {}, 총 금액: {}", 
                reservation.getUser().getId(), reservation.getReservation_code(), reservation.getTotal_amount());
    }

    @Override
    @Transactional
    public Reservation update(Long id, Reservation reservation) {
        ReservationEntity existing = reservationRepository.findById(id)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);
        
        existing.setStatus(reservation.getStatus());
        existing.setTotal_amount(reservation.getTotal_amount());
        existing.setUpdatedAt(LocalDateTime.now());
        
        return Reservation.fromEntity(reservationRepository.save(existing));
    }

    @Override
    public List<Reservation> findById(Long id) {
        return reservationRepository.findById(id).stream()
                .map(Reservation::fromEntity)
                .toList();
    }

    @Override
    public ReservationResponseDTO findByIdAsDTO(Long id) {
        return reservationRepository.findWithDetailsById(id)
                .map(ReservationResponseDTO::fromEntity)
                .orElseThrow(() -> new RuntimeException("예약을 찾을 수 없습니다."));
    }

    @Override
    public Page<Reservation> findAll(Pageable pageable) {
        return reservationRepository.findAll(pageable).map(Reservation::fromEntity);
    }

    @Override
    public Page<ReservationResponseDTO> findAllAsDTO(Pageable pageable) {
        return reservationRepository.findAll(pageable).map(ReservationResponseDTO::fromEntity);
    }

    @Override
    public Page<ReservationResponseDTO> findAllWithFilters(String category, String term, String date, ReservationStatus status, Pageable pageable) {
        // Q클래스들의 패키지 경로를 임포트 없이 명시적으로 사용하되, 가독성을 위해 변수 할당
        com.team_tree.urmole.infrastructure.persistence.entity.QReservationEntity reservation = com.team_tree.urmole.infrastructure.persistence.entity.QReservationEntity.reservationEntity;
        com.team_tree.urmole.infrastructure.persistence.entity.QUsersEntity user = com.team_tree.urmole.infrastructure.persistence.entity.QUsersEntity.usersEntity;
        com.team_tree.urmole.infrastructure.persistence.entity.QPaymentEntity payment = com.team_tree.urmole.infrastructure.persistence.entity.QPaymentEntity.paymentEntity;
        com.team_tree.urmole.infrastructure.persistence.entity.QMatchScheduleEntity matchSchedule = com.team_tree.urmole.infrastructure.persistence.entity.QMatchScheduleEntity.matchScheduleEntity;

        com.querydsl.core.BooleanBuilder builder = new com.querydsl.core.BooleanBuilder();

        // 1. 검색어 필터 (카테고리가 없으면 여러 필드에서 검색)
        if (term != null && !term.trim().isEmpty()) {
            com.querydsl.core.BooleanBuilder searchBuilder = new com.querydsl.core.BooleanBuilder();
            
            if (category != null && !category.isEmpty() && !"all".equalsIgnoreCase(category)) {
                // 특정 카테고리가 지정된 경우
                if ("reservation_code".equals(category)) {
                    searchBuilder.and(reservation.reservation_code.containsIgnoreCase(term));
                } else if ("payment_code".equals(category)) {
                    searchBuilder.and(payment.paymentCode.containsIgnoreCase(term));
                } else if ("user_name".equals(category)) {
                    searchBuilder.and(user.name.containsIgnoreCase(term));
                } else if ("user_email".equals(category)) {
                    searchBuilder.and(user.email.containsIgnoreCase(term));
                } else if ("user_phone".equals(category)) {
                    searchBuilder.and(user.phone.containsIgnoreCase(term));
                }
            } else {
                // 카테고리가 없거나 'all'인 경우 모든 필드에서 검색 (OR 조건)
                searchBuilder.or(reservation.reservation_code.containsIgnoreCase(term));
                searchBuilder.or(payment.paymentCode.containsIgnoreCase(term));
                searchBuilder.or(user.name.containsIgnoreCase(term));
                searchBuilder.or(user.email.containsIgnoreCase(term));
                searchBuilder.or(user.phone.containsIgnoreCase(term));
            }
            builder.and(searchBuilder);
        }

        // 2. 경기 일자 필터
        if (date != null && !date.isEmpty()) {
            try {
                java.time.LocalDate localDate = java.time.LocalDate.parse(date);
                java.time.LocalDateTime startOfDay = localDate.atStartOfDay();
                java.time.LocalDateTime endOfDay = localDate.atTime(23, 59, 59);
                builder.and(matchSchedule.matchDate.between(startOfDay, endOfDay));
            } catch (Exception e) {
                log.error("날짜 파싱 실패: {}", date);
            }
        }

        // 3. 상태 필터
        if (status != null) {
            builder.and(reservation.status.eq(status));
        }

        List<ReservationEntity> content = queryFactory
                .selectFrom(reservation)
                .leftJoin(reservation.user, user).fetchJoin()
                .leftJoin(reservation.payment, payment).fetchJoin()
                .leftJoin(reservation.matchScheduleEntity, matchSchedule).fetchJoin()
                .where(builder)
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .orderBy(reservation.createdAt.desc())
                .fetch();

        long total = queryFactory
                .select(reservation.count())
                .from(reservation)
                .leftJoin(reservation.user, user)
                .leftJoin(reservation.payment, payment)
                .leftJoin(reservation.matchScheduleEntity, matchSchedule)
                .where(builder)
                .fetchOne();

        List<ReservationResponseDTO> dtos = content.stream()
                .map(ReservationResponseDTO::fromEntity)
                .toList();

        return new org.springframework.data.domain.PageImpl<>(dtos, pageable, total);
    }

    @Override
    public List<Reservation> findAll() {
        return reservationRepository.findAll().stream()
                .map(Reservation::fromEntity)
                .toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        ReservationEntity reservation = reservationRepository.findById(id)
                .orElseThrow(ReservationRuntimeException::RESERVATION_NOT_FOUND);
        reservationRepository.delete(reservation);
    }

    @Transactional
    public void cleanupExpiredReservations() {
        LocalDateTime now = LocalDateTime.now();
        List<ReservationEntity> expiredReservations = reservationRepository.findByStatusAndExpiresAtBefore(ReservationStatus.pending, now);

        if(expiredReservations.isEmpty()) return;

        for(ReservationEntity reservation : expiredReservations) {
            
            reservation.setStatus(ReservationStatus.expired);

            List<ScheduleSeatEntity> seats = scheduleSeatRepository.findByReservation(reservation);
            for(ScheduleSeatEntity seat : seats) {
                seat.setReservation(null);
                seat.setUsers(null);
            }
            
            log.info("[Scheduler] 만료된 예약 취소 및 좌석 해제 : {}", reservation.getReservation_code());
        }
    }

}
