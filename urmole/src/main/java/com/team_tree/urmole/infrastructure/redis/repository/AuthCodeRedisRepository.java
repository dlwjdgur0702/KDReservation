package com.team_tree.urmole.infrastructure.redis.repository;

import java.time.Duration;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import com.team_tree.urmole.domain.auth.repository.AuthCodeRepository;

import lombok.RequiredArgsConstructor;

/**
 * Redis 기반 인증 코드 저장소 구현체
 */
@Repository
@RequiredArgsConstructor
public class AuthCodeRedisRepository implements AuthCodeRepository {

    private final RedisTemplate<String, String> redisTemplate;

    @Override
    public void save(String key, String value, long ttlSeconds) {
        redisTemplate.opsForValue().set(key, value, Duration.ofSeconds(ttlSeconds));
    }

    @Override
    public String find(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    @Override
    public void delete(String key) {
        redisTemplate.delete(key);
    }

    @Override
    public boolean exists(String key) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }

    @Override
    public long getTtl(String key) {
        Long ttl = redisTemplate.getExpire(key);
        return ttl != null && ttl > 0 ? ttl : -1;
    }

    @Override
    public long incrementAttempts(String key) {
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            // 처음 생성 시 5분 후 만료
            redisTemplate.expire(key, Duration.ofMinutes(5));
        }
        return count != null ? count : 0;
    }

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
