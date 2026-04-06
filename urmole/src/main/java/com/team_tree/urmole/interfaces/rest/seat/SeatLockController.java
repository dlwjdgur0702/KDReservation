package com.team_tree.urmole.interfaces.rest.seat;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.global.error.exception.RedisRuntimeException;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLockDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLockStatus;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/seats/lock")
@RequiredArgsConstructor
public class SeatLockController {
    private final MatchSeatLockService matchSeatLockService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<SeatLockStatus> lock(@RequestBody SeatLockDTO dto) {
        if (matchSeatLockService.isLocked(dto.getScheduleId(), dto.getSectionId(), dto.getSeatId(), dto.getUserId())) {
            return ResponseEntity.ok(SeatLockStatus.LOCKED_BY_ME);
        }

        if (matchSeatLockService.isLockedByAny(dto.getScheduleId(), dto.getSectionId(), dto.getSeatId())) {
            return ResponseEntity.ok(SeatLockStatus.LOCKED_BY_ANY);
        }

        boolean acquired = matchSeatLockService.acquireLock(dto.getScheduleId(), dto.getSectionId(), dto.getSeatId(), dto.getUserId());
        if (acquired) {
            return ResponseEntity.ok(SeatLockStatus.LOCK);
        } else {
            throw RedisRuntimeException.REDIS_SEAT_LOCK();
        }
    }

    @GetMapping("/{scheduleId}/{sectionId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<SeatLockDTO>> getLockSeats(@PathVariable("scheduleId") Long scheduleId, @PathVariable("sectionId") Long sectionId) {
        List<SeatLockDTO> locks = matchSeatLockService.getLocksBySection(scheduleId, sectionId);
        return ResponseEntity.ok(locks);
    }

    /**
     * 좌석 락 해제
     */
    @DeleteMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> unlock(@RequestBody SeatLockDTO dto) {
        matchSeatLockService.releaseLock(dto.getScheduleId(), dto.getSectionId(), dto.getSeatId(), dto.getUserId());
        return ResponseEntity.noContent().build();
    }

    /**
     * 선택한 모든 좌석 락 해제 (일괄 처리)
     */
    @DeleteMapping("/batch")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> unlockBatch(@RequestBody List<SeatLockDTO> dtos) {
        for (SeatLockDTO dto : dtos) {
            matchSeatLockService.releaseLock(dto.getScheduleId(), dto.getSectionId(), dto.getSeatId(), dto.getUserId());
        }
        return ResponseEntity.noContent().build();
    }
}
