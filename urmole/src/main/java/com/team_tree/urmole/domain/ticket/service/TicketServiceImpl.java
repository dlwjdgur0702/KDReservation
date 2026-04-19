package com.team_tree.urmole.domain.ticket.service;

import java.io.IOException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.google.zxing.WriterException;
import com.team_tree.urmole.domain.payment.model.PaymentStatus;
import com.team_tree.urmole.domain.ticket.exception.TicketRuntimeException;
import com.team_tree.urmole.domain.ticket.model.Ticket;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.common.util.QRGenerator;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TicketEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.TicketRepository;
import com.team_tree.urmole.infrastructure.redis.repository.RedisRepository;
import com.team_tree.urmole.interfaces.dto.request.ticket.CreateTicketDTO;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class TicketServiceImpl implements TicketService {
    private final TicketRepository ticketRepository;
    private final ScheduleSeatRepository scheduleSeatRepository;
    private final RedisRepository redisRepository;

    @Value("${com.team_tree.base.url}")
    private String baseURL;

    @Override
    @Transactional
    public void createTicket(CreateTicketDTO dto) {
        
        List<ScheduleSeatEntity> scheduleSeats = scheduleSeatRepository.findAllById(dto.getScheduleSeatIds());

        List<TicketEntity> ticketEntities = new ArrayList<>();
        for (ScheduleSeatEntity scheduleSeat : scheduleSeats) {
            if (scheduleSeat.getReservation().getPayment().getStatus() != PaymentStatus.paid) {
                throw TicketRuntimeException.NOT_PAID_TICKET();
            }
            String ticketId = UUID.randomUUID().toString();
            // Map<String, Object> claims = Ticket.getClaims(scheduleSeat);
            LocalDateTime now = LocalDateTime.now();
            // LocalDateTime matchDate = scheduleSeat.getMatchSchedule().getMatchDate();
            // Long seconds = Duration.between(now, matchDate).getSeconds();

            // if (seconds < 0) { throw TicketRuntimeException.DATE_PASSED(); }
            // String token = JWTUtil.generateToken(claims, seconds);

            TicketEntity ticket = TicketEntity.builder()
                    .id(ticketId)
                    .scheduleSeat(scheduleSeat)
                    // .verifyToken(token)
                    .createdAt(now)
                    .updatedAt(now)
                    .build();

            ticketEntities.add(ticket);
        }
        ticketRepository.saveAll(ticketEntities);
    }

    @Override
    public List<Ticket> findTicketByReservationIdAndUserEmail(Long reservationId, String email) {
        List<TicketEntity> ticketEntities = ticketRepository.findAllByReservationIdAndUserEmail(reservationId, email);
        return ticketEntities.stream().map(Ticket::fromEntity).toList();
    }

    @Override
    @Transactional
    public Object getQR(String ticketId, String currentUserEmail) {
        try {
            TicketEntity entity = ticketRepository.findById(ticketId)
                    .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
            if (!entity.getScheduleSeat().getUsers().getEmail().equals(currentUserEmail))
                throw TicketRuntimeException.CAN_NOT_CREATE_QR();
            ScheduleSeatEntity scheduleSeat = entity.getScheduleSeat();
            Map<String, Object> claims = Ticket.getClaims(ticketId, scheduleSeat);
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime matchDate = scheduleSeat.getMatchSchedule().getMatchDate();
            Long seconds = Duration.between(now, matchDate).getSeconds();

            if (seconds < 0) {
                throw TicketRuntimeException.DATE_PASSED();
            }
            String token = JWTUtil.generateToken(claims, seconds);
            entity.setVerifyToken(token);
            ticketRepository.save(entity);
            String url = baseURL + "/api/tickets/qr/verify?token=" + token;
            return QRGenerator.createQR(url);
        } catch (RuntimeException | IOException | WriterException e) {
            throw TicketRuntimeException.CAN_NOT_CREATE_QR();
        }
    }

    @Override
    public boolean verifyQR(String token) {
        Map<String, Object> claims = JWTUtil.validateToken(token);
        String ticketId = (String) claims.get("ticketId");

        Number reservationIdNum = (Number) claims.get("reservationId");
        Long reservationId = reservationIdNum.longValue();

        Number paymentIdNum = (Number) claims.get("paymentId");
        Long paymentId = paymentIdNum.longValue();

        Number matchScheduleIdNum = (Number) claims.get("matchScheduleId");
        Long matchScheduleId = matchScheduleIdNum.longValue();

        Number seatIdNum = (Number) claims.get("seatId");
        Long seatId = seatIdNum.longValue();

        Number sectionIdNum = (Number) claims.get("sectionId");
        Long sectionId = sectionIdNum.longValue();

        Number scheduleSeatIdNum = (Number) claims.get("sectionId");
        Long scheduleSeatId = scheduleSeatIdNum.longValue();
        
        String email = (String) claims.get("email");
        
        String key = "ticket:" + ticketId + ":" + scheduleSeatId + ":" + reservationId + ":" + paymentId + ":" + email
                + ":" + matchScheduleId + ":" + sectionId + ":" + seatId;
        
        Long expired = 3600L * 24L;

        if (redisRepository.exists(key)) {
            throw TicketRuntimeException.ALREADY_USED_TICKET();
        }

        redisRepository.save(key, "a used ticket", expired);

        // TODO: 후처리(옵션) -> 카톡으로 사용 여부 보내기. 등등
        return true;
    }
}
