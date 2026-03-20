package com.team_tree.urmole.domain.auth.repository;

/**
 * 인증 코드 저장소 인터페이스
 * Redis를 사용한 인증 코드 저장 및 검증
 */
public interface AuthCodeRepository {

    /**
     * 인증 코드 저장
     * @param key 키 (예: auth:code:email:admin@example.com)
     * @param value 값 (JSON 형식의 인증 코드 정보)
     * @param ttlSeconds 유효 시간 (초)
     */
    void save(String key, String value, long ttlSeconds);

    /**
     * 인증 코드 조회
     * @param key 키
     * @return 인증 코드 정보 (JSON), 없으면 null
     */
    String find(String key);

    /**
     * 인증 코드 삭제
     * @param key 키
     */
    void delete(String key);

    /**
     * 인증 코드 존재 확인
     * @param key 키
     * @return 존재하면 true
     */
    boolean exists(String key);

    /**
     * 남은 유효 시간 조회
     * @param key 키
     * @return 남은 시간 (초), 없으면 -1
     */
    long getTtl(String key);

    /**
     * 인증 코드 시도 횟수 증가
     * @param key 키
     * @return 증가된 시도 횟수
     */
    long incrementAttempts(String key);

    /**
     * Rate Limiting을 위한 요청 카운트 증가
     * @param key 키
     * @param ttlSeconds 유효 시간 (초)
     * @return 현재 카운트
     */
    long incrementRateLimit(String key, long ttlSeconds);
}
