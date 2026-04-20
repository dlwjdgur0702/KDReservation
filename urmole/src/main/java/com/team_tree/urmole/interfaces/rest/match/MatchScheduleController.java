package com.team_tree.urmole.interfaces.rest.match;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.domain.match.service.interfaces.MatchScheduleService;
import com.team_tree.urmole.interfaces.dto.request.match.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.ScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.ScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/matches/schedules")
@RequiredArgsConstructor
public class MatchScheduleController {
    private final MatchScheduleService matchScheduleService;
    /*
     * Feature for ADMIN
     */
    @GetMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public PageResponseDTO<MatchSchedule> search(@ModelAttribute ScheduleSearchDTO searchDTO,
            @ModelAttribute PageRequestDTO pageRequestDTO) {
        return matchScheduleService.search(searchDTO, pageRequestDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<MatchSchedule> findOne(@PathVariable("id") Long id) {
        return ResponseEntity.ok(matchScheduleService.findOne(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Long> create(@Valid @RequestBody ScheduleCreateDTO createDTO) {
        return ResponseEntity.ok(matchScheduleService.create(createDTO));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<MatchSchedule> update(
            @PathVariable("id") Long id,
            @Valid @RequestBody MatchScheduleUpdateDTO updateDTO) {
        return ResponseEntity.ok(matchScheduleService.update(id, updateDTO));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        matchScheduleService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /*
     * Feature for User
     */

    @GetMapping("/detail-schedule/{id}")
    public ResponseEntity<MatchSchedule> detailSchedule(@PathVariable("id") Long id) {
        return ResponseEntity.ok(matchScheduleService.findOne(id));
    }
    
    /**
     * 다가오는 N일간의 경기 일정 조회
     * @param days 조회할 일수 (기본값: 10, 최대: 30)
     * @return 경기 일정 리스트
     */
    @GetMapping("/upcoming-days")
    public ResponseEntity<List<MatchSchedule>> getUpcomingDays(
            @RequestParam(name = "days", defaultValue = "10") int days) {

        if (days < 1 || days > 30) {
            throw com.team_tree.urmole.domain.match.exception.MatchScheduleRuntimeException.INVALID_DAYS_PARAM();
        }

        List<MatchSchedule> schedules = matchScheduleService.findUpcomingDays(days);
        return ResponseEntity.ok(schedules);
    }

    /**
     * 특정 연/월에 해당하는 모든 경기 일정 조회
     * @param year 연도
     * @param month 월 (1-12)
     * @return 경기 일정 리스트
     */
    @GetMapping("/by-month")
    public ResponseEntity<List<MatchSchedule>> getByMonth(
            @RequestParam int year,
            @RequestParam int month) {

        if (year < 2020 || year > 2100) {
            throw com.team_tree.urmole.domain.match.exception.MatchScheduleRuntimeException.INVALID_YEAR_PARAM();
        }
        if (month < 1 || month > 12) {
            throw com.team_tree.urmole.domain.match.exception.MatchScheduleRuntimeException.INVALID_MONTH_PARAM();
        }

        List<MatchSchedule> schedules = matchScheduleService.findByMonth(year, month);
        return ResponseEntity.ok(schedules);
    }

}
