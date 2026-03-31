package com.team_tree.urmole.infrastructure.redis.repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Repository;

import com.team_tree.urmole.infrastructure.redis.repository.interfaces.ZSetRedisRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatLockDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

/**
 * Redis Sorted Set을 활용한 좌석 락 관리 구현체
 *
 * Key 구조: match:{matchId}:seat:locks
 * Member: seaction:{sectionId}seat:{seatId}user:{userId} (좌석 단위, userId 포함)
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

    // Lua 스크립트: 좌석 락 확인 (유저 무관, 원자적)
    // Keys: [key]
    // Args: [seatPrefix, now]
    // 반환: 1 (락됨), 0 (락 안 됨)
    private static final String IS_SEAT_LOCKED_BY_ANY_SCRIPT =
        "local key = KEYS[1]\n" +
        "local seatPrefix = ARGV[1]\n" +
        "local now = tonumber(ARGV[2])\n" +
        "\n" +
        "-- 만료된 락 정리\n" +
        "redis.call('ZREMRANGEBYSCORE', key, 0, now)\n" +
        "\n" +
        "-- 전체 멤버 조회\n" +
        "local members = redis.call('ZRANGE', key, 0, -1)\n" +
        "\n" +
        "-- seatPrefix로 시작하는 멤버 검색\n" +
        "for i, member in ipairs(members) do\n" +
        "    if string.sub(member, 1, string.len(seatPrefix)) == seatPrefix then\n" +
        "        return 1  -- 락됨\n" +
        "    end\n" +
        "end\n" +
        "\n" +
        "return 0  -- 락 안 됨\n";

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

    private String getLockKey(Long matchId, Long sectionId) {
        return "match:" + matchId + ":section:" + sectionId + ":seat:locks";
    }

    private String getMember(Long seatId, Long userId) {
        return "seat:" + seatId + ":user:" + userId;
    }

    private String getSeatPrefix(Long seatId) {
        return "seat:" + seatId + ":";
    }

    @Override
    public boolean lockSeat(Long matchId, Long sectionId, Long seatId, Long userId, long expiresAt) {
        String key = getLockKey(matchId, sectionId);
        String member = getMember(seatId, userId);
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
        String key = getLockKey(matchId, sectionId);
        String member = getMember(seatId, userId);
        return redisRepository.zRemove(key, member);
    }

    @Override
    public long cleanupExpiredLocks(Long matchId, Long sectionId) {
        String key = getLockKey(matchId, sectionId);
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
        String key = getLockKey(matchId, sectionId);
        String member = getMember(seatId, userId);

        // 만료된 락 정리 후 조회
        cleanupExpiredLocks(matchId, sectionId);

        Double score = redisRepository.zScore(key, member);
        return score != null ? score.longValue() : null;
    }

    /**
     * 특정 유저의 락인지 확인 (userId까지 매칭)
     */
    @Override
    public boolean isSeatLocked(Long matchId, Long sectionId, Long seatId, Long userId) {
        String key = getLockKey(matchId, sectionId);
        String member = getMember(seatId, userId);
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
        log.info("[IS_LOCKED_BY_USER] key:{}, member:{}, locked:{}", key, member, locked);
        return locked;
    }

    /**
     * 해당 좌석이 누구에게든 락되어 있는지 확인
     */
    public boolean isSeatLockedByAny(Long matchId, Long sectionId, Long seatId) {
        String key = getLockKey(matchId, sectionId);
        String seatPrefix = getSeatPrefix(seatId);
        long now = System.currentTimeMillis();

        // Lua 스크립트로 원자적 락 확인 (만료 정리 + prefix 검색)
        Long result = (Long) redisRepository.executeLuaScript(
            IS_SEAT_LOCKED_BY_ANY_SCRIPT,
            java.util.Collections.singletonList(key),
            java.util.Arrays.asList(
                seatPrefix,
                String.valueOf(now)
            )
        );

        boolean locked = result != null && result == 1L;
        log.info("[IS_LOCKED_BY_ANY] key:{}, seatPrefix:{}, locked:{}", key, seatPrefix, locked);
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

    @Override
    public List<SeatLockDTO> getLocksBySection(Long matchId, Long sectionId) {
        String key = getLockKey(matchId, sectionId);

        // 만료된 락 정리
        cleanupExpiredLocks(matchId, sectionId);

        // 전체 락 조회
        Set<String> allMembers = redisRepository.zRange(key, 0, -1);

        // 섹션 필터링을 위한 패턴: seaction:{sectionId}seat:{seatId}user:{userId}
        String sectionPrefix = "seaction:" + sectionId + "seat:";
        Pattern pattern = Pattern.compile("seaction:(\\d+)seat:(\\d+)user:(\\d+)");

        List<SeatLockDTO> sectionLocks = new ArrayList<>();

        for (String member : allMembers) {
            if (member.startsWith(sectionPrefix)) {
                // seatId, userId 추출
                Matcher matcher = pattern.matcher(member);
                if (matcher.find()) {
                    Long seatId = Long.parseLong(matcher.group(2));
                    Long userId = Long.parseLong(matcher.group(3));

                    // 만료 시간 조회
                    Double score = redisRepository.zScore(key, member);
                    Long expiresAt = score != null ? score.longValue() : null;

                    sectionLocks.add(SeatLockDTO.builder()
                        .scheduleId(matchId)
                        .sectionId(sectionId)
                        .seatId(seatId)
                        .userId(userId)
                        .expiresAt(expiresAt)
                        .build());
                }
            }
        }

        log.info("[GET_LOCKS_BY_SECTION] matchId:{}, sectionId:{}, count:{}",
            matchId, sectionId, sectionLocks.size());

        return sectionLocks;
    }
}
