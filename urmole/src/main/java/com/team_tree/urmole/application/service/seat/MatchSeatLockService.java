package com.team_tree.urmole.application.service.seat;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import com.team_tree.urmole.global.error.exception.RedisRuntimeException;
import com.team_tree.urmole.infrastructure.redis.repository.interfaces.ZSetRedisRepository;
import com.team_tree.urmole.infrastructure.websocket.dto.ScheduleSeatMessage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * 매치 좌석 락 관리 서비스
 * Redis Sorted Set(ZSet)을 활용하여 시간 기반 좌석 락 관리
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchSeatLockService {

    private final ZSetRedisRepository seatLockRepository;

    @Value("${com.team_tree.match.seat.lock.timeout.seconds:1800}")
    private long lockTimeoutSeconds;

    /**
     * 좌석 락 획득
     *
     * @param scheduleId 매치 스케줄 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 락 획득 성공 시 true
     * @throws IllegalArgumentException 필수 파라미터가 null인 경우
     * @throws IllegalStateException 이미 다른 사용자가 락을 보유한 경우
     */
    @Transactional
    public boolean acquireLock(Long scheduleId, Long sectionId, Long seatId, Long userId) {
        validateParameters(scheduleId, seatId, userId);

        // 만료된 락 정리
        long cleanedUp = seatLockRepository.cleanupExpiredLocks(scheduleId);
        if (cleanedUp > 0) {
            log.info("Cleaned up {} expired locks for schedule:{}", cleanedUp, scheduleId);
        }

        // 이미 락이 걸려있는지 확인
        if (seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)) {
            log.warn("Seat already locked - scheduleId:{}, seatId:{}", scheduleId, seatId);
            return false;
        }

        // 락 만료 시간 계산
        long expiresAt = System.currentTimeMillis() + (lockTimeoutSeconds * 1000);

        // 락 획득 시도
        boolean acquired = seatLockRepository.lockSeat(scheduleId, sectionId, seatId, userId, expiresAt);

        if (acquired) {
            log.info("Seat lock acquired - scheduleId:{}, seatId:{}, userId:{}, expiresAt:{}",
                    scheduleId, seatId, userId, expiresAt);
        }

        return acquired;
    }

    /**
     * 좌석 락 해제
     *
     * @param scheduleId 매치 스케줄 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 해제된 락 수
     */
    @Transactional
    public long releaseLock(Long scheduleId, Long sectionId, Long seatId, Long userId) {
        validateParameters(scheduleId, seatId, userId);

        long removed = seatLockRepository.unlockSeat(scheduleId, sectionId, seatId, userId);

        if (removed > 0) {
            log.info("Seat lock released - scheduleId:{}, seatId:{}, userId:{}",
                    scheduleId, seatId, userId);
        } else {
            log.warn("No lock found to release - scheduleId:{}, seatId:{}, userId:{}",
                    scheduleId, seatId, userId);
        }

        return removed;
    }

    /**
     * 좌석 락 연장
     *
     * @param scheduleId 매치 스케줄 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 연장 성공 시 true
     */
    @Transactional
    public boolean extendLock(Long scheduleId, Long sectionId, Long seatId, Long userId) {
        validateParameters(scheduleId, seatId, userId);

        // 기존 락이 존재하는지 확인
        if (!seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)) {
            log.warn("Cannot extend non-existent lock - scheduleId:{}, seatId:{}, userId:{}",
                    scheduleId, seatId, userId);
            return false;
        }

        // 새로운 만료 시간으로 락 갱신 (ZSet은 같은 member의 score를 덮어씀)
        long newExpiresAt = System.currentTimeMillis() + (lockTimeoutSeconds * 1000);
        boolean extended = seatLockRepository.lockSeat(scheduleId, sectionId, seatId, userId, newExpiresAt);

        if (extended) {
            log.info("Seat lock extended - scheduleId:{}, seatId:{}, userId:{}, newExpiresAt:{}",
                    scheduleId, seatId, userId, newExpiresAt);
        }

        return extended;
    }

    /**
     * 좌석 락 상태 확인
     *
     * @param scheduleId 매치 스케줄 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 락이 존재하면 true
     */
    public boolean isLocked(Long scheduleId, Long sectionId, Long seatId, Long userId) {
        validateParameters(scheduleId, seatId, userId);
        return seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId);
    }

    /**
     * 좌석 락 만료 시간 조회
     *
     * @param scheduleId 매치 스케줄 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 만료 시간 timestamp, 락이 없으면 null
     */
    public Long getLockExpiration(Long scheduleId, Long sectionId, Long seatId, Long userId) {
        validateParameters(scheduleId, seatId, userId);
        return seatLockRepository.getLockExpiration(scheduleId, sectionId, seatId, userId);
    }

    /**
     * 매치의 전체 좌석 락 수 조회
     *
     * @param scheduleId 매치 스케줄 ID
     * @return 락 수
     */
    public long getLockCount(Long scheduleId) {
        if (scheduleId == null) {
            throw new IllegalArgumentException("Schedule ID cannot be null");
        }
        return seatLockRepository.getLockCount(scheduleId);
    }

    /**
     * 만료된 락 정리 (스케줄러 등에서 주기적 실행용)
     *
     * @param scheduleId 매치 스케줄 ID
     * @return 정리된 락 수
     */
    @Transactional
    public long cleanupExpiredLocks(Long scheduleId) {
        if (scheduleId == null) {
            throw new IllegalArgumentException("Schedule ID cannot be null");
        }
        long cleanedUp = seatLockRepository.cleanupExpiredLocks(scheduleId);
        if (cleanedUp > 0) {
            log.info("Cleaned up {} expired locks for schedule:{}", cleanedUp, scheduleId);
        }
        return cleanedUp;
    }

    /**
     * MatchSeat 객체로 락 획득
     *
     * @param matchSeat 매치 좌석 정보
     * @param userId 사용자 ID
     * @return 락 획득 성공 시 true
     */
    @Transactional
    public boolean acquireLock(ScheduleSeatMessage matchSeat) {
        validateParameters(matchSeat);
        return acquireLock(matchSeat.getScheduleId(), matchSeat.getSectionId(), matchSeat.getSeatId(), matchSeat.getUserId());
    }

    /**
     * MatchSeat 객체로 락 해제
     *
     * @param matchSeat 매치 좌석 정보
     * @param userId 사용자 ID
     * @return 해제된 락 수
     */
    @Transactional
    public long releaseLock(ScheduleSeatMessage matchSeat) {
        validateParameters(matchSeat);
        return releaseLock(matchSeat.getScheduleId(), matchSeat.getSectionId(), matchSeat.getSeatId(), matchSeat.getUserId());
    }

    /**
     * 파라미터 검증
     */
    private void validateParameters(Long scheduleId, Long seatId, Long userId) {
        if (scheduleId == null) {
            throw new IllegalArgumentException("Schedule ID cannot be null");
        }
        if (seatId == null) {
            throw new IllegalArgumentException("Seat ID cannot be null");
        }
        if (userId == null) {
            throw new IllegalArgumentException("User ID cannot be null");
        }
    }

    /**
     * 파라미터 검증 
     */
    private void validateParameters(ScheduleSeatMessage matchSeat) {
        if (matchSeat == null) {
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
        if (matchSeat.getScheduleId() == null) {
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
        if (matchSeat.getSectionId() == null) {
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
        if (matchSeat.getSeatId() == null) {
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
        if (matchSeat.getUserId() == null) {
            throw RedisRuntimeException.REDIS_PUBLISH_ERROR();
        }
    }
}
