package com.team_tree.urmole.interfaces.rest.seat;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.global.error.exception.RedisRuntimeException;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLockDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLockStatus;

import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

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
    
}
