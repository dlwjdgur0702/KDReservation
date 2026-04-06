package com.team_tree.urmole.infrastructure.redis.repository;

import java.time.Duration;
import java.util.List;
import java.util.Set;

import org.springframework.data.redis.core.script.DefaultRedisScript;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import com.team_tree.urmole.infrastructure.redis.repository.interfaces.BasicRedisRepository;

import lombok.extern.log4j.Log4j2;


/**
 * Redis 기반 인증 코드 저장소 구현체
 */
@Repository
@Log4j2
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

    // ==================== Lua Script Operations ====================

    /**
     * Lua 스크립트 실행
     * @param script Lua 스크립트
     * @param keys 키 목록
     * @param args 인자 목록
     * @return 실행 결과
     */
    @Override
    public Object executeLuaScript(String script, List<String> keys, List<String> args) {
        return redisTemplate.execute(
            new DefaultRedisScript<>(script, Long.class),
            keys,
            (Object[]) args.toArray(new String[0])
        );
    }

    // ==================== ZSet (Sorted Set) Operations ====================

    /**
     * ZSet에 멤버 추가 (score와 함께)
     * @param key 키 (예: match:123:seat:locks)
     * @param member 멤버 (예: seat:456:user:789)
     * @param score 점수 (보통 만료 시간 timestamp)
     * @return 추가 성공 시 true
     */
    @Override
    public boolean zAdd(String key, String member, double score) {
        Boolean result = redisTemplate.opsForZSet().add(key, member, score);
        return Boolean.TRUE.equals(result);
    }

    /**
     * ZSet에서 멤버 삭제
     * @param key 키
     * @param member 멤버
     * @return 삭제된 멤버 수
     */
    @Override
    public long zRemove(String key, String member) {
        Long result = redisTemplate.opsForZSet().remove(key, member);
        return result != null ? result : 0;
    }

    /**
     * ZSet에서 score 범위에 해당하는 멤버 삭제
     * @param key 키
     * @param minScore 최소 점수
     * @param maxScore 최대 점수
     * @return 삭제된 멤버 수
     */
    @Override
    public long zRemoveRangeByScore(String key, double minScore, double maxScore) {
        Long result = redisTemplate.opsForZSet().removeRangeByScore(key, minScore, maxScore);
        return result != null ? result : 0;
    }

    /**
     * ZSet에서 특정 멤버의 score 조회
     * @param key 키
     * @param member 멤버
     * @return 점수, 없으면 null
     */
    @Override
    public Double zScore(String key, String member) {
        return redisTemplate.opsForZSet().score(key, member);
    }

    /**
     * ZSet에서 멤버 존재 확인
     * @param key 키
     * @param member 멤버
     * @return 존재하면 true
     */
    @Override
    public boolean zIsMember(String key, String member) {
        return Boolean.TRUE.equals(redisTemplate.opsForZSet().score(key, member) != null);
    }

    /**
     * ZSet에서 지정된 순위 범위의 멤버 조회 (오름차순)
     * @param key 키
     * @param start 시작 순위 (0부터)
     * @param end 끝 순위 (-1은 끝까지)
     * @return 멤버 목록
     */
    @Override
    public Set<String> zRange(String key, long start, long end) {
        return redisTemplate.opsForZSet().range(key, start, end);
    }

    /**
     * ZSet의 전체 멤버 수 조회
     * @param key 키
     * @return 멤버 수
     */
    @Override
    public long zSize(String key) {
        Long result = redisTemplate.opsForZSet().size(key);
        return result != null ? result : 0;
    }

}
