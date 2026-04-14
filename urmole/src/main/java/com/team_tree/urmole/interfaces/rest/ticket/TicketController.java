package com.team_tree.urmole.interfaces.rest.ticket;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.ticket.service.TicketService;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.QRGenerator;
import com.team_tree.urmole.interfaces.dto.request.ticket.RequestQRCodeDTO;

import lombok.RequiredArgsConstructor;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {
    private TicketService ticketService;

    @PostMapping("create")
    public ResponseEntity<?> createTicket() {
        try {
            return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).body(QRGenerator.createQR("http://localhost:5173"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("qr")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getQRCode(@AuthenticationPrincipal Users user, @RequestParam RequestQRCodeDTO dto) {
        
        return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).body(ticketService.getQR(dto.getTicketId(), user.getEmail()));
    }
    
}
