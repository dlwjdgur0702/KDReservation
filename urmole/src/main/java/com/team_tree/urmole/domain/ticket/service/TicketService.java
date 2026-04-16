package com.team_tree.urmole.domain.ticket.service;

import java.util.List;

import com.team_tree.urmole.domain.ticket.model.Ticket;
import com.team_tree.urmole.interfaces.dto.request.ticket.CreateTicketDTO;

public interface TicketService {
    void createTicket(CreateTicketDTO dto);
    List<Ticket> findTicketByReservationIdAndUserEmail(Long reservationId, String email);
    Object getQR(String ticketId, String currentUserEmail);
    boolean verifyQR(String token);
}
