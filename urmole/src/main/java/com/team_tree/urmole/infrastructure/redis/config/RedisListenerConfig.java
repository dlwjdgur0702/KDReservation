package com.team_tree.urmole.infrastructure.redis.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

import com.team_tree.urmole.infrastructure.redis.service.MatchSeatLockSubscriber;
import com.team_tree.urmole.infrastructure.redis.service.RedisSubscriber;


@Configuration
public class RedisListenerConfig {

    @Bean
    public RedisMessageListenerContainer container(
        RedisConnectionFactory connectionFactory,
        MatchSeatLockSubscriber matchSeatLockSubscriber,
        RedisSubscriber redisSubscriber
    ) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);

        // 좌석 락 메시지 구독 (seat-lock:{scheduleId}:{sectionId})
        container.addMessageListener(matchSeatLockSubscriber, new PatternTopic("seat-lock:*"));

        // 기존 테스트용 구독
        container.addMessageListener(redisSubscriber, new PatternTopic("test"));

        return container;
    }
}