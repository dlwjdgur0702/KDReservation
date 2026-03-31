package com.team_tree.urmole.config;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/**
 * 테스트용 Redis 설정
 *
 * 테스트 실행 시 Redis가 필요합니다:
 * 1. 로컬 Redis 실행: redis-server --port 16379
 * 2. Docker 사용: docker run -d -p 16379:6379 redis:7-alpine
 */
@TestConfiguration
@Profile("test")
public class TestRedisConfig {

    /**
     * 테스트용 Redis Connection Factory
     * 포트 16379 사용 (기본 6379와 충돌 방지)
     */
    @Bean
    @Primary
    public RedisConnectionFactory testRedisConnectionFactory() {
        RedisStandaloneConfiguration config = new RedisStandaloneConfiguration();
        config.setHostName("localhost");
        config.setPort(16379);

        System.out.println("[Test] Redis configured for localhost:16379");

        LettuceConnectionFactory factory = new LettuceConnectionFactory(config);
        factory.setShareNativeConnection(false); // 테스트에서 연결 공유 비활성화
        return factory;
    }

    /**
     * 테스트용 RedisTemplate
     */
    @Bean
    @Primary
    public RedisTemplate<String, String> testRedisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, String> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new StringRedisSerializer());
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setHashValueSerializer(new StringRedisSerializer());
        template.setEnableTransactionSupport(true);
        template.afterPropertiesSet();

        System.out.println("[Test] RedisTemplate configured");

        return template;
    }
}
