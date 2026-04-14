package com.team_tree.urmole.domain.ticket.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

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

        // TODO: Schedule Seat 안에 있는 예약 -> 결제 entity로 가서 결제 검증.

        // TODO: JWT 발급 클레임 설정하기
        Map<String, Object> claims = Ticket.getClaims(scheduleSeat);
        
        // TODO: expireDate 계산.
        String token = JWTUtil.generateToken(claims, 0);
        
        // TODO: QRCode 생성 url 만들기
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

        // TODO: 클레임으로 Key 만들기.
        String key = "temp";
        Long expired = 1L;
        // TODO: redis 처리 -> 캐시된 정보가 존재하다면 이미 사용된 티켓 -> 사용하지 않았다면 캐시
        if (redisRepository.exists(key)) {
            throw TicketRuntimeException.ALREADY_USED_TICKET();
        }

        redisRepository.save(key, "a used ticket", expired);

        // TODO: 후처리(옵션) -> 카톡으로 사용 여부 보내기. 등등
        return true;
    }
}
