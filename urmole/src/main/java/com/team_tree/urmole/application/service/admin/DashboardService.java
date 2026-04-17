package com.team_tree.urmole.application.service.admin;

import java.time.LocalDate;

import org.springframework.stereotype.Service;

import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import com.team_tree.urmole.interfaces.dto.response.dash.ReservationCountDTO;
import com.team_tree.urmole.interfaces.dto.response.dash.ReservationTotalRevenueDTO;
import com.team_tree.urmole.interfaces.dto.response.health.HealthResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final ReservationRepository reservationRepository;
    private final HealthCheckService healthCheckService;

    /**
     * Calculates reservation count comparison between current month and previous month.
     *
     * @return ReservationCountDTO containing this month's count, previous month's count,
     *         and growth rate percentage (null if growth rate cannot be calculated)
     */
    public ReservationCountDTO findReservationCountOnMonth() {
        LocalDate now = LocalDate.now();
        int currentYear = now.getYear();
        int currentMonth = now.getMonthValue();
        long thisMonthCount = reservationRepository.findReservationCountOnMonth(currentYear, currentMonth);

        LocalDate prevMonthDate = now.minusMonths(1);
        int prevYear = prevMonthDate.getYear();
        int prevMonth = prevMonthDate.getMonthValue();
        long prevMonthCount = reservationRepository.findReservationCountOnMonth(prevYear, prevMonth);

        // Growth rate calculation: ((this month - previous month) / previous month) * 100
        // Returns null when previous month is 0 (undefined growth rate)
        Float growthRate = null;
        if (prevMonthCount > 0) {
            growthRate = ((float) (thisMonthCount - prevMonthCount) / prevMonthCount) * 100;
        }

        return new ReservationCountDTO(thisMonthCount, prevMonthCount, growthRate);
    }

    public ReservationTotalRevenueDTO findTotalRevenueOnMonth() {
        LocalDate now = LocalDate.now();
        int currentYear = now.getYear();
        int currentMonth = now.getMonthValue();
        long thisMonthRevenue = reservationRepository.findTotalRevenueOnMonth(currentYear, currentMonth);

        LocalDate prevMonthDate = now.minusMonths(1);
        int prevYear = prevMonthDate.getYear();
        int prevMonth = prevMonthDate.getMonthValue();
        long prevMonthRevenue = reservationRepository.findTotalRevenueOnMonth(prevYear, prevMonth);

        Float growthRate = null;
        if (prevMonthRevenue > 0) {
            growthRate = ((float) (thisMonthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100;
        }

        return new ReservationTotalRevenueDTO(thisMonthRevenue, prevMonthRevenue, growthRate);
    }

    /**
     * Checks the health of all registered services.
     *
     * @return HealthResponse containing overall status and individual service statuses
     */
    public HealthResponse checkHealth() {
        return healthCheckService.checkAll();
    }
}
