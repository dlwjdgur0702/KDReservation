package com.team_tree.urmole.infrastructure.redis.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

import com.team_tree.urmole.infrastructure.redis.service.RedisSubscriber;


@Configuration
public class RedisListenerConfig {

    @Bean
    public RedisMessageListenerContainer container(
        RedisConnectionFactory connectionFactory,
        RedisSubscriber subscriber
    ) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);
        container.addMessageListener(subscriber, new PatternTopic("test"));
        return container;
    }
}