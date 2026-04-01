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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/seats/lock")
@RequiredArgsConstructor
public class SeatLockController {
    private final MatchSeatLockService matchSeatLockService;

    @PostMapping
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

    @GetMapping("/lock")
    public ResponseEntity<List<SeatLockDTO>> getLockSeats(@RequestBody SeatLockDTO dto) {
        List<SeatLockDTO> locks = matchSeatLockService.getLocksBySection(dto.getScheduleId(), dto.getSectionId());
        return ResponseEntity.ok(locks);
    }
    
}
