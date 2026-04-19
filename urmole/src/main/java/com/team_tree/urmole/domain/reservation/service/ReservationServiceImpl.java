package com.team_tree.urmole.domain.reservation.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import com.team_tree.urmole.application.service.payment.TossPaymentService;
import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.domain.match.model.MatchScheduleStatus;
import com.team_tree.urmole.domain.payment.service.interfaces.PaymentService;
import com.team_tree.urmole.domain.reservation.exception.ReservationRuntimeException;
import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;
import com.team_tree.urmole.domain.ticket.service.TicketService;
import com.team_tree.urmole.infrastructure.messaging.producer.PaymentSoldEventProducer;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.PaymentRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.ticket.CreateTicketDTO;
import com.team_tree.urmole.interfaces.dto.response.reservation.MyPageReservationListResponse;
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
    private final TicketService ticketService;
    private final MatchSeatLockService matchSeatLockService;
    private final PaymentSoldEventProducer paymentSoldEventProducer;
    private final TossPaymentService tossPaymentService;
    private final SeatRepository seatRepository;
    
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

        // long existingCount = scheduleSeatRepository.countByMatchScheduleIdAndUsersId(request.getScheduleId(), request.getUserId());
        // if (existingCount + request.getSeatIds().size() > MAX_TICKETS_PER_MATCH) {
        //     throw ReservationRuntimeException.EXCEEDED_MAX_TICKETS();
        // }

        List<ScheduleSeatEntity> checkList = scheduleSeatRepository.findByMatchScheduleIdAndSeatIdIn(request.getScheduleId(), request.getSeatIds());
        log.info("Check List Size: {}", checkList.size());
        // 1. 좌석의 존재 여부 체크
        if (!checkList.isEmpty()) {
            // 1-1. 좌석이 존재함. 누군가가 이미 좌석을 선점. 그러므로 예외 처리
            throw ReservationRuntimeException.ALREADY_RESERVED();
        }

        // 2. 좌석 락과 요청 좌석이 일치하는지 체크
        for (Long seatId : request.getSeatIds()) {
            // 2-1. 락이 걸려있는데, 락이 걸린 좌석과 요청한 좌석이 일치하지 않음. 예외 처리
            if (!matchSeatLockService.isLocked(request.getScheduleId(), request.getSectionId(), seatId, user.getId())) {
                throw ReservationRuntimeException.LOCK_NOT_FOUND();
            }
        }

        // 3. 스케줄 좌석을 만들기 전 좌석 엔티티를 조회.
        List<SeatEntity> seats = seatRepository.findAllById(request.getSeatIds());
        if (seats.size() != request.getSeatIds().size()) {
            throw new RuntimeException("일부 좌석이 존재하지 않습니다.");
        }

        // 4. 스케줄 좌석들이 없고, 좌석 락과 요청 좌석들이 일치할 때, 유저를 위한 새 스케줄 좌석을 생성.
        List<ScheduleSeatEntity> scheduleSeats = seats.stream()
            .map(seat -> ScheduleSeatEntity
                .builder()
                .matchSchedule(matchSchedule)
                .seat(seat)
                .build())
                .toList();
        
        // if (scheduleSeats.size() != request.getSeatIds().size()) {
            // throw new RuntimeException("일부 좌석이 존재하지 않습니다.");
        // }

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
                // .scheduleSeats(scheduleSeats)
                .build();

        ReservationEntity savedReservation = reservationRepository.save(reservationEntity);

        for (ScheduleSeatEntity ss : scheduleSeats) {
            ss.assignToReservation(savedReservation, user);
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

        // TODO: create ScheduleSeat Entities For Reservation and Ticket
        // Create Tickets and QRs
        // Completed
        List<Long> ss = scheduleSeatRepository.findByReservation(savedReservation)
            .stream()
            .map(data -> data.getId())
            .toList();
            
        CreateTicketDTO dto = new CreateTicketDTO(ss);
        ticketService.createTicket(dto);

        // TODO: send message after payment is confirmed
        // 결제 완료 후 Kafka 이벤트 발행
        publishPaymentSoldEvents(savedReservation);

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

        // 2. 연결된 좌석 해제
        List<ScheduleSeatEntity> linkedSeats = scheduleSeatRepository.findByReservation(reservation);
        for (ScheduleSeatEntity ss : linkedSeats) {
            ss.cancelReservation();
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
    public Page<ReservationResponseDTO> searchReservations(com.team_tree.urmole.interfaces.dto.request.reservation.ReservationSearchDTO dto, Pageable pageable) {
        return reservationRepository.search(dto, pageable)
                .map(ReservationResponseDTO::fromEntity);
    }

    @Override
    public Page<ReservationResponseDTO> findAllAsDTO(Pageable pageable) {
        return reservationRepository.findAll(pageable).map(ReservationResponseDTO::fromEntity);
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

    @Override
    @Transactional
    public void cleanupExpiredReservations() {
        LocalDateTime now = LocalDateTime.now();
        List<ReservationEntity> expiredReservations = reservationRepository.findByStatusAndExpiresAtBefore(ReservationStatus.pending, now);

        if(expiredReservations.isEmpty()) return;

        for(ReservationEntity reservation : expiredReservations) {

            reservation.expire();

            List<ScheduleSeatEntity> seats = scheduleSeatRepository.findByReservation(reservation);
            for(ScheduleSeatEntity seat : seats) {
                seat.cancelReservation();
            }

            log.info("[Scheduler] 만료된 예약 취소 및 좌석 해제 : {}", reservation.getReservation_code());
        }
    }


    /**
     * 내 예약 목록 조회
     */
    @Override
    @Transactional(readOnly = true)
    public MyPageReservationListResponse findMyReservations(
        Long userId,
        List<ReservationStatus> statuses,
        LocalDateTime cursor,
        Integer limit
    ) {
        // limit 기본값 설정
        int effectiveLimit = (limit != null) ? limit : 10;

        // limit + 1개 조회하여 hasNext 판별
        PageRequest pageRequest = PageRequest.of(0, effectiveLimit + 1);

        List<ReservationEntity> entities = reservationRepository.findMyReservationsCursor(
            userId, statuses, cursor, pageRequest
        );

        // hasNext 판별
        boolean hasNext = entities.size() > effectiveLimit;

        // 마지막 항목 제거 (hasNext 판별용으로 조회한 항목)
        List<ReservationEntity> resultEntities = hasNext
            ? entities.subList(0, effectiveLimit)
            : entities;

        // DTO 변환
        List<ReservationResponseDTO> data = resultEntities.stream()
            .map(ReservationResponseDTO::fromEntity)
            .collect(Collectors.toList());

        // nextCursor 계산
        String nextCursor = null;
        if (hasNext && !resultEntities.isEmpty()) {
            ReservationEntity lastEntity = resultEntities.get(resultEntities.size() - 1);
            nextCursor = lastEntity.getCreatedAt().format(DateTimeFormatter.ISO_DATE_TIME);
        }

        return MyPageReservationListResponse.builder()
            .data(data)
            .nextCursor(nextCursor)
            .hasNext(hasNext)
            .build();
    }

    private void publishPaymentSoldEvents(ReservationEntity reservation) {
        List<ScheduleSeatEntity> scheduleSeats = scheduleSeatRepository
            .findByReservationId(reservation.getId());

        for (ScheduleSeatEntity ss : scheduleSeats) {
            paymentSoldEventProducer.sendPaymentSoldEvent(
                reservation.getId(),
                ss.getMatchSchedule().getId(),
                ss.getSeat().getSection().getId(),
                ss.getSeat().getId()
            );
        }
    }

}
