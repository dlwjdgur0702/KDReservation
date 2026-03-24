package com.team_tree.urmole.infrastructure.redis.repository;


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
}
