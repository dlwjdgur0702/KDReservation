package com.team_tree.urmole.interfaces.dto.response.health;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HealthResponse {
    private String status;        // "HEALTHY" or "UNHEALTHY"
    private LocalDateTime timestamp;
    private List<ServiceHealthStatus> services;
}
