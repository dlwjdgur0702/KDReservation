package com.team_tree.urmole.interfaces.dto.response.health;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceHealthStatus {
    private String name;
    private String status;  // "UP" or "DOWN"
    private Long latencyMs;
    private String error;   // null when UP
}
