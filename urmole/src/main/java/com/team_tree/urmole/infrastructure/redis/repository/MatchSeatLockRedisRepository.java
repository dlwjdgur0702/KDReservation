package com.team_tree.urmole.infrastructure.redis.repository;

import org.springframework.stereotype.Repository;

import com.team_tree.urmole.infrastructure.redis.repository.interfaces.ZSetRedisRepository;

/**
 * Redis Sorted Set을 활용한 좌석 락 관리 구현체
 *
 * Key 구조: match:{matchId}:seat:locks
 * Member: seat:{seatId}:user:{userId}
 * Score: 만료 시간 timestamp (epoch millis)
 */
@Repository
public class MatchSeatLockRedisRepository implements ZSetRedisRepository {

    private final RedisRepository redisRepository;

    public MatchSeatLockRedisRepository(RedisRepository redisRepository) {
        this.redisRepository = redisRepository;
    }

    private String getLockKey(Long matchId) {
        return "match:" + matchId + ":seat:locks";
    }

    private String getMember(Long sectionId, Long seatId, Long userId) {
        return "seaction:" + sectionId + "seat:" + seatId + ":user:" + userId;
    }

    @Override
    public boolean lockSeat(Long matchId, Long sectionId, Long seatId, Long userId, long expiresAt) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId, userId);
        return redisRepository.zAdd(key, member, (double) expiresAt);
    }

    @Override
    public long unlockSeat(Long matchId, Long sectionId, Long seatId, Long userId) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId, userId);
        return redisRepository.zRemove(key, member);
    }

    @Override
    public long cleanupExpiredLocks(Long matchId) {
        String key = getLockKey(matchId);
        long now = System.currentTimeMillis();
        // 현재 시간보다 score가 작은(만료된) 락 삭제
        return redisRepository.zRemoveRangeByScore(key, 0, (double) now);
    }

    @Override
    public Long getLockExpiration(Long matchId, Long sectionId, Long seatId, Long userId) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId, userId);
        Double score = redisRepository.zScore(key, member);
        return score != null ? score.longValue() : null;
    }

    @Override
    public boolean isSeatLocked(Long matchId, Long sectionId, Long seatId, Long userId) {
        String key = getLockKey(matchId);
        String member = getMember(sectionId, seatId, userId);

        // 먼저 만료된 락 정리
        cleanupExpiredLocks(matchId);

        // 락 존재 확인
        Double score = redisRepository.zScore(key, member);
        if (score == null) {
            return false;
        }

        // 만료되지 않은 락만 true 반환
        return score > System.currentTimeMillis();
    }

    @Override
    public long getLockCount(Long matchId) {
        String key = getLockKey(matchId);
        // 만료된 락 정리 후 카운트
        cleanupExpiredLocks(matchId);
        return redisRepository.zSize(key);
    }
}
