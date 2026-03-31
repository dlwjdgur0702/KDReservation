package com.team_tree.urmole.infrastructure.redis.repository.interfaces;

/**
 * Redis Sorted Set(ZSet) 기반 좌석 락 관리 Repository
 * 시간 기반(score) 정렬을 활용하여 만료된 락을 효율적으로 관리
 *
 * Key 구조: match:{matchId}:seat:locks
 * Member: seaction:{sectionId}seat:{seatId} (좌석 단위)
 * Score: 만료 시간 timestamp (epoch millis)
 */
public interface ZSetRedisRepository {

    /**
     * 좌석 락 추가
     * @param matchId 매치 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @param expiresAt 만료 시간 (timestamp)
     * @return 락 획득 성공 시 true
     */
    boolean lockSeat(Long matchId, Long sectionId, Long seatId, Long userId, long expiresAt);

    /**
     * 좌석 락 해제
     * @param matchId 매치 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 해제된 락 수
     */
    long unlockSeat(Long matchId, Long sectionId, Long seatId, Long userId);

    /**
     * 만료된 좌석 락 정리
     * @param matchId 매치 ID
     * @return 정리된 락 수
     */
    long cleanupExpiredLocks(Long matchId);

    /**
     * 좌석 락 만료 시간 조회
     * @param matchId 매치 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 만료 시간 timestamp, 없으면 null
     */
    Long getLockExpiration(Long matchId, Long sectionId, Long seatId, Long userId);

    /**
     * 좌석 락 존재 확인
     * @param matchId 매치 ID
     * @param seatId 좌석 ID
     * @param userId 사용자 ID
     * @return 락이 존재하면 true
     */
    boolean isSeatLocked(Long matchId, Long sectionId, Long seatId, Long userId);

    /**
     * 매치의 전체 좌석 락 수 조회
     * @param matchId 매치 ID
     * @return 락 수
     */
    long getLockCount(Long matchId);
}
