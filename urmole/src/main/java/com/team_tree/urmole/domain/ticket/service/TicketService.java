package com.team_tree.urmole.domain.ticket.service;

import com.team_tree.urmole.interfaces.dto.request.ticket.CreateTicketDTO;

public interface TicketService {
    void createTicket(CreateTicketDTO dto);
    Object getQR(String ticketId, String currentUserEmail);
    boolean verifyQR(String token);
}
