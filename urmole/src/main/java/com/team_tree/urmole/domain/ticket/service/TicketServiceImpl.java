package com.team_tree.urmole.domain.ticket.service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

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

@Service
@RequiredArgsConstructor
public class TicketServiceImpl implements TicketService {
    private TicketRepository ticketRepository;
    private ScheduleSeatRepository scheduleSeatRepository;
    private RedisRepository redisRepository;


    @Value("${com.team_tree.base.url}")
    private String backendURL;

    @Transactional
    public void createTicket(CreateTicketDTO dto) {
        String ticketId = UUID.randomUUID().toString();

        ScheduleSeatEntity scheduleSeat = scheduleSeatRepository.findById(dto.getScheduleSeatId()).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());

        if (scheduleSeat.getReservation().getPayment().getStatus() != PaymentStatus.paid) {
            throw TicketRuntimeException.NOT_PAID_TICKET();
        }

        Map<String, Object> claims = Ticket.getClaims(scheduleSeat);
        
        String token = JWTUtil.generateToken(claims, 300);
        
        String redirectUrl = backendURL + "/api/tickets/qr/verify?token=" + token;

        LocalDateTime now = LocalDateTime.now();
        TicketEntity ticket = TicketEntity.builder()
            .id(ticketId)
            .scheduleSeat(scheduleSeat)
            .redirectUrl(redirectUrl)
            .createdAt(now)
            .updatedAt(now)
            .build();

        ticketRepository.save(ticket);
    }

    public Object getQR(String ticketId, String currentUserEmail) {
        try {
            TicketEntity entity = ticketRepository.findById(ticketId).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
            return QRGenerator.createQR(entity.getRedirectUrl());
        } catch (Exception e) {
            throw TicketRuntimeException.CAN_NOT_CREATE_QR();
        }
    }

    public boolean verifyQR(String token) {
        Map<String, Object> claims = JWTUtil.validateToken(token);
        Long ticketId = (Long) claims.get("id");
        Long scheduleSeatId = (Long) claims.get("seatId");
        Long reservationId = (Long) claims.get("reservationId");
        Long paymentId = (Long) claims.get("paymentId");
        String email = (String) claims.get("email");
        String matchScheduleId = (String) claims.get("matchScheduleId");
        String seatId = (String) claims.get("seatId");
        String sectionId = (String) claims.get("sectionId");

        String key = "ticket:" + ticketId + ":" + scheduleSeatId + ":" + reservationId + ":" + paymentId + ":" + email + ":" + matchScheduleId + ":" + ":" + sectionId + seatId;;
        Long expired = 3600L * 24L;

        if (redisRepository.exists(key)) {
            throw TicketRuntimeException.ALREADY_USED_TICKET();
        }

        redisRepository.save(key, "a used ticket", expired);

        // TODO: 후처리(옵션) -> 카톡으로 사용 여부 보내기. 등등
        return true;
    }
}
