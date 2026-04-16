package com.team_tree.urmole.interfaces.rest.ticket;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.ticket.model.Ticket;
import com.team_tree.urmole.domain.ticket.service.TicketService;
import com.team_tree.urmole.domain.user.model.Users;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Log4j2
@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {
    private final TicketService ticketService;

    // @Value("${app.cookie.ticket.token.verify}")
    // private String ticketTokenVerify;

    @GetMapping("reservation/{reservationId}")
    public ResponseEntity<List<Ticket>> findMyTickets(@PathVariable("reservationId") Long reservationId) {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        Users authenticatedUser = (Users) authentication.getPrincipal();

        if (authenticatedUser == null || authenticatedUser.getEmail() == null) {
            log.error("[/my] 인증된 사용자를 찾을 수 없습니다");
            return ResponseEntity.badRequest().build();
        }

        String email = authenticatedUser.getEmail();
        List<Ticket> tickets = ticketService.findTicketByReservationIdAndUserEmail(reservationId, email);
        return ResponseEntity.ok(tickets);
    }
    

    @GetMapping("qr/{ticketId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getQRCode(@PathVariable("ticketId") String ticketId) {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        Users authenticatedUser = (Users) authentication.getPrincipal();

        if (authenticatedUser == null || authenticatedUser.getEmail() == null) {
            log.error("[/my] 인증된 사용자를 찾을 수 없습니다");
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).body(ticketService.getQR(ticketId, authenticatedUser.getEmail()));
    }
    
    @GetMapping("qr/verify")
    public ResponseEntity<?> verifyQRCode(
        // HttpServletRequest request,
        @RequestParam("token") String token
    ) {
        // String cacheToken = CookieUtil.getCookie(ticketTokenVerify, request.getCookies());

        return ResponseEntity.ok(ticketService.verifyQR(token));
    }
}
