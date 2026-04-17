package com.team_tree.urmole.interfaces.rest.admin;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.admin.DashboardService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping("/api/admin/dash")
@RequiredArgsConstructor
public class AdminDashController {
    private final DashboardService dashboardService;
    
    @GetMapping("reservation/count")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> findReservationCountOnMonth() {
        return ResponseEntity.ok(dashboardService.findReservationCountOnMonth());
    }
    
    @GetMapping("reservation/total-revenue")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> findTotalRevenueOnMonth() {
        return ResponseEntity.ok(dashboardService.findTotalRevenueOnMonth());
    }

    @GetMapping("health")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> checkHealth() {
        return ResponseEntity.ok(dashboardService.checkHealth());
    }
}
