package com.team_tree.urmole.infrastructure.redis.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

import com.team_tree.urmole.infrastructure.redis.service.MatchSeatLockSubscriber;


@Configuration
public class RedisListenerConfig {

    @Bean
    protected RedisMessageListenerContainer container(
        RedisConnectionFactory connectionFactory,
        MatchSeatLockSubscriber matchSeatLockSubscriber
    ) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);

        // 좌석 락 메시지 구독 (seat-lock:{scheduleId}:{sectionId})
        container.addMessageListener(matchSeatLockSubscriber, new PatternTopic("seat-lock:*"));

        return container;
    }
}