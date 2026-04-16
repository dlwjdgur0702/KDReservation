package com.team_tree.urmole.interfaces.dto.request.ticket;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateTicketDTO {
    private List<Long> scheduleSeatIds;
}
