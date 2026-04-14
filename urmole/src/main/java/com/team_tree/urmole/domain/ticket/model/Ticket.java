package com.team_tree.urmole.domain.ticket.model;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ticket {
    private String id;
    private Long scheduleSeatId;
    
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    public static Map<String, Object> getClaims(ScheduleSeatEntity entity) {
        Map<String, Object> claims = new HashMap<>();
        // TODO: 클레임 값 설정하기.
        return claims;
    }
}
