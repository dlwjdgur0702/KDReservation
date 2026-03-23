package com.team_tree.urmole.infrastructure.redis.repository;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;


/**
 * Redis 기반 인증 코드 저장소 구현체
 */
@Repository
public class RedisRepository implements BasicRedisRepository {

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    /**
     * 인증 코드 저장
     * @param key 키 (예: auth:code:email:admin@example.com)
     * @param value 값 (JSON 형식의 인증 코드 정보)
     * @param ttlSeconds 유효 시간 (초)
     */
    @Override
    public void save(String key, String value, long ttlSeconds) {
        redisTemplate.opsForValue().set(key, value, Duration.ofSeconds(ttlSeconds));
    }

    /**
     * 인증 코드 조회
     * @param key 키
     * @return 인증 코드 정보 (JSON), 없으면 null
     */
    @Override
    public String find(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    /**
     * 인증 코드 삭제
     * @param key 키
     */
    @Override
    public void delete(String key) {
        redisTemplate.delete(key);
    }

    /**
     * 인증 코드 존재 확인
     * @param key 키
     * @return 존재하면 true
     */
    @Override
    public boolean exists(String key) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }

    /**
     * 남은 유효 시간 조회
     * @param key 키
     * @return 남은 시간 (초), 없으면 -1
     */
    @Override
    public long getTtl(String key) {
        Long ttl = redisTemplate.getExpire(key);
        return ttl != null && ttl > 0 ? ttl : -1;
    }

    /**
     * 인증 코드 시도 횟수 증가
     * @param key 키
     * @return 증가된 시도 횟수
     */
    @Override
    public long incrementAttempts(String key) {
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            // 처음 생성 시 5분 후 만료
            redisTemplate.expire(key, Duration.ofMinutes(5));
        }
        return count != null ? count : 0;
    }

    /**
     * Rate Limiting을 위한 요청 카운트 증가
     * @param key 키
     * @param ttlSeconds 유효 시간 (초)
     * @return 현재 카운트
     */
    @Override
    public long incrementRateLimit(String key, long ttlSeconds) {
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            // 처음 생성 시 지정된 TTL 적용
            redisTemplate.expire(key, Duration.ofSeconds(ttlSeconds));
        }
        return count != null ? count : 0;
    }
    
}
