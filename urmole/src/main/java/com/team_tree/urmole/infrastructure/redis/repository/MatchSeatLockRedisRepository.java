package com.team_tree.urmole.infrastructure.redis.repository;

import org.springframework.stereotype.Repository;

import com.team_tree.urmole.infrastructure.redis.repository.interfaces.ZSetRedisRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

/**
 * Redis Sorted Set을 활용한 좌석 락 관리 구현체
 *
 * Key 구조: match:{matchId}:seat:locks
 * Member: seaction:{sectionId}seat:{seatId} (좌석 단위, userId 미포함)
 * Score: 만료 시간 timestamp (epoch millis)
 *
 * Lua 스크립트로 원자적 락 연산 보장
 */
@Log4j2
@Repository
@RequiredArgsConstructor
public class MatchSeatLockRedisRepository implements ZSetRedisRepository {
    private final RedisRepository redisRepository;

    // ==================== Lua Scripts ====================

    // Lua 스크립트: 좌석 락 획득 (원자적)
    // Keys: [key]
    // Args: [member, expiresAt, now]
    // 반환: 1 (성공), 0 (실패 - 이미 락됨)
    private static final String LOCK_SEAT_SCRIPT =
        "local key = KEYS[1]\n" +
        "local member = ARGV[1]\n" +
        "local expiresAt = tonumber(ARGV[2])\n" +
        "local now = tonumber(ARGV[3])\n" +
        "\n" +
        "-- 만료된 락 정리\n" +
        "redis.call('ZREMRANGEBYSCORE', key, 0, now)\n" +
        "\n" +
        "-- 해당 좌석의 락 확인\n" +
        "if redis.call('ZSCORE', key, member) then\n" +
        "    return 0  -- 이미 락됨\n" +
        "end\n" +
        "\n" +
        "-- 락 획득\n" +
        "redis.call('ZADD', key, expiresAt, member)\n" +
        "return 1  -- 성공\n";

    // Lua 스크립트: 만료된 락 정리 (원자적)
    // Keys: [key]
    // Args: [now]
    // 반환: 정리된 락 수
    private static final String CLEANUP_EXPIRED_LOCKS_SCRIPT =
        "local key = KEYS[1]\n" +
        "local now = tonumber(ARGV[1])\n" +
        "\n" +
        "-- 만료된 락 제거 및 카운트 반환\n" +
        "return redis.call('ZREMRANGEBYSCORE', key, 0, now)\n";

    // Lua 스크립트: 좌석 락 확인 (원자적)
    // Keys: [key]
    // Args: [member, now]
    // 반환: 1 (락됨), 0 (락 안 됨)
    private static final String IS_SEAT_LOCKED_SCRIPT =
        "local key = KEYS[1]\n" +
        "local member = ARGV[1]\n" +
        "local now = tonumber(ARGV[2])\n" +
        "\n" +
        "-- 만료된 락 정리\n" +
        "redis.call('ZREMRANGEBYSCORE', key, 0, now)\n" +
        "\n" +
        "-- 해당 좌석의 락 확인\n" +
        "local score = redis.call('ZSCORE', key, member)\n" +
        "if score then\n" +
        "    return 1  -- 락됨\n" +
        "else\n" +
        "    return 0  -- 락 안 됨\n" +
        "end\n";

    // Lua 스크립트: 락 수 조회 (원자적)
    // Keys: [key]
    // Args: [now]
    // 반환: 유효한 락 수
    private static final String GET_LOCK_COUNT_SCRIPT =
        "local key = KEYS[1]\n" +
        "local now = tonumber(ARGV[1])\n" +
        "\n" +
        "-- 만료된 락 정리\n" +
        "redis.call('ZREMRANGEBYSCORE', key, 0, now)\n" +
        "\n" +
        "-- 전체 락 수 반환\n" +
        "return redis.call('ZCARD', key)\n";

    // ==================== Helper Methods ====================

    private String getLockKey(Long matchId) {
        return "match:" + matchId + ":seat:locks";
    }

    private String getMember(Long sectionId, Long seatId) {
        // userId 제거: 좌석 단위로만 락 관리
        return "seaction:" + sectionId + "seat:" + seatId;
    }

    @Override
    public boolean lockSeat(Long matchId, Long sectionId, Long seatId, Long userId, long expiresAt) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId);
        long now = System.currentTimeMillis();

        log.info("[LOCK] Lua - key:{}, member:{}, expiresAt:{}", key, member, expiresAt);

        // Lua 스크립트로 원자적 락 획득 (만료 정리 + 체크 + 획득)
        Long result = (Long) redisRepository.executeLuaScript(
            LOCK_SEAT_SCRIPT,
            java.util.Collections.singletonList(key),
            java.util.Arrays.asList(
                member,
                String.valueOf(expiresAt),
                String.valueOf(now)
            )
        );

        boolean acquired = result != null && result == 1L;
        log.info("[LOCK] Lua result: {}, acquired: {}", result, acquired);
        return acquired;
    }

    @Override
    public long unlockSeat(Long matchId, Long sectionId, Long seatId, Long userId) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId);
        return redisRepository.zRemove(key, member);
    }

    @Override
    public long cleanupExpiredLocks(Long matchId) {
        String key = getLockKey(matchId);
        long now = System.currentTimeMillis();

        // Lua 스크립트로 원자적 만료 락 정리
        Long result = (Long) redisRepository.executeLuaScript(
            CLEANUP_EXPIRED_LOCKS_SCRIPT,
            java.util.Collections.singletonList(key),
            java.util.Collections.singletonList(String.valueOf(now))
        );

        long cleanedUp = result != null ? result : 0;
        log.info("[CLEANUP] Cleaned up {} expired locks for key:{}", cleanedUp, key);
        return cleanedUp;
    }

    @Override
    public Long getLockExpiration(Long matchId, Long sectionId, Long seatId, Long userId) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId);

        // 만료된 락 정리 후 조회
        cleanupExpiredLocks(matchId);

        Double score = redisRepository.zScore(key, member);
        return score != null ? score.longValue() : null;
    }

    @Override
    public boolean isSeatLocked(Long matchId, Long sectionId, Long seatId, Long userId) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId);
        long now = System.currentTimeMillis();

        // Lua 스크립트로 원자적 락 확인 (만료 정리 + 확인)
        Long result = (Long) redisRepository.executeLuaScript(
            IS_SEAT_LOCKED_SCRIPT,
            java.util.Collections.singletonList(key),
            java.util.Arrays.asList(
                member,
                String.valueOf(now)
            )
        );

        boolean locked = result != null && result == 1L;
        log.info("[IS_LOCKED] key:{}, member:{}, locked:{}", key, member, locked);
        return locked;
    }

    @Override
    public long getLockCount(Long matchId) {
        String key = getLockKey(matchId);
        long now = System.currentTimeMillis();

        // Lua 스크립트로 원자적 락 수 조회 (만료 정리 + 카운트)
        Long result = (Long) redisRepository.executeLuaScript(
            GET_LOCK_COUNT_SCRIPT,
            java.util.Collections.singletonList(key),
            java.util.Collections.singletonList(String.valueOf(now))
        );

        long count = result != null ? result : 0;
        log.info("[LOCK_COUNT] key:{}, count:{}", key, count);
        return count;
    }
}
