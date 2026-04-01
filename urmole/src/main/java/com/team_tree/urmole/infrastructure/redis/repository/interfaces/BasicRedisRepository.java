package com.team_tree.urmole.infrastructure.redis.repository.interfaces;


/**
 * Redis 기반 데이터 저장소 추상 클래스
 * 하위 클래스에서 RedisTemplate을 주입받아 사용
 */
public interface BasicRedisRepository {
    /**
     * 인증 코드 저장
     * @param key 키 (예: auth:code:email:admin@example.com)
     * @param value 값 (JSON 형식의 인증 코드 정보)
     * @param ttlSeconds 유효 시간 (초)
     */
    public void save(String key, String value, long ttlSeconds);

    /**
     * 인증 코드 조회
     * @param key 키
     * @return 인증 코드 정보 (JSON), 없으면 null
     */
    public String find(String key);

    /**
     * 인증 코드 삭제
     * @param key 키
     */
    public void delete(String key);

    /**
     * 인증 코드 존재 확인
     * @param key 키
     * @return 존재하면 true
     */
    public boolean exists(String key);

    /**
     * 남은 유효 시간 조회
     * @param key 키
     * @return 남은 시간 (초), 없으면 -1
     */
    public long getTtl(String key);

    /**
     * 인증 코드 시도 횟수 증가
     * @param key 키
     * @return 증가된 시도 횟수
     */
    public long incrementAttempts(String key);

    /**
     * Rate Limiting을 위한 요청 카운트 증가
     * @param key 키
     * @param ttlSeconds 유효 시간 (초)
     * @return 현재 카운트
     */
    public long incrementRateLimit(String key, long ttlSeconds);

    // ==================== ZSet (Sorted Set) Operations ====================

    /**
     * ZSet에 멤버 추가 (score와 함께)
     * @param key 키 (예: match:123:seat:locks)
     * @param member 멤버 (예: seat:456:user:789)
     * @param score 점수 (보통 만료 시간 timestamp)
     * @return 추가 성공 시 true
     */
    public boolean zAdd(String key, String member, double score);

    /**
     * ZSet에서 멤버 삭제
     * @param key 키
     * @param member 멤버
     * @return 삭제된 멤버 수
     */
    public long zRemove(String key, String member);

    /**
     * ZSet에서 score 범위에 해당하는 멤버 삭제
     * @param key 키
     * @param minScore 최소 점수
     * @param maxScore 최대 점수
     * @return 삭제된 멤버 수
     */
    public long zRemoveRangeByScore(String key, double minScore, double maxScore);

    /**
     * ZSet에서 특정 멤버의 score 조회
     * @param key 키
     * @param member 멤버
     * @return 점수, 없으면 null
     */
    public Double zScore(String key, String member);

    /**
     * ZSet에서 멤버 존재 확인
     * @param key 키
     * @param member 멤버
     * @return 존재하면 true
     */
    public boolean zIsMember(String key, String member);

    /**
     * ZSet에서 지정된 순위 범위의 멤버 조회 (오름차순)
     * @param key 키
     * @param start 시작 순위 (0부터)
     * @param end 끝 순위 (-1은 끝까지)
     * @return 멤버 목록
     */
    public java.util.Set<String> zRange(String key, long start, long end);

    /**
     * ZSet의 전체 멤버 수 조회
     * @param key 키
     * @return 멤버 수
     */
    public long zSize(String key);

    // ==================== Lua Script Operations ====================

    /**
     * Lua 스크립트 실행
     * @param script Lua 스크립트
     * @param keys 키 목록
     * @param args 인자 목록
     * @return 실행 결과
     */
    public Object executeLuaScript(String script, java.util.List<String> keys, java.util.List<String> args);

}
