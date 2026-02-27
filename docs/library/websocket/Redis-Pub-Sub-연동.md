
## 7. Redis Pub/Sub 연동

### 왜 Redis Pub/Sub이 필요한가?

```
┌─────────────────────────────────────────────────────────────┐
│                 Multiple Server Problem                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Client1 ──WebSocket──> Server1 (만약 여기서 처리)          │
│                       │                                     │
│   Client2 ──WebSocket──> Server2 (X 메시지 못 받음!)         │
│                                                              │
│   Redis Pub/Sub으로 해결:                                    │
│   어느 서버에서든 메시지를 받으면 Redis를 통해 전파          │
└─────────────────────────────────────────────────────────────┘
```

### Redis 설정

```gradle
dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-data-redis'
}
```

### Redis 메시지 리스너

```java
package com.team_tree.urmole.config;

import com.team_tree.urmole.domain.seat.dto.SeatStatusMessage;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RedisSeatSubscriber implements MessageListener {

    private final SimpMessagingTemplate messagingTemplate;
    private final ObjectMapper objectMapper;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            String json = new String(message.getBody());
            SeatStatusMessage statusMessage = objectMapper.readValue(json, SeatStatusMessage.class);

            // Redis에서 받은 메시지를 WebSocket 클라이언트에게 전파
            messagingTemplate.convertAndSend(
                "/topic/seats/" + statusMessage.getScheduleId(),
                statusMessage
            );
        } catch (Exception e) {
            // 에러 처리
        }
    }
}
```

### Redis 발행자

```java
@Component
@RequiredArgsConstructor
public class RedisSeatPublisher {

    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    public void publishSeatStatus(Long scheduleId, Seat seat) {
        try {
            SeatStatusMessage message = /* ... */;
            String json = objectMapper.writeValueAsString(message);

            // Redis 채널에 발행
            redisTemplate.convertAndSend("seat-updates", json);
        } catch (Exception e) {
            // 에러 처리
        }
    }
}
```

### Redis 설정 클래스

```java
@Configuration
@RequiredArgsConstructor
public class RedisConfig {

    @Bean
    public RedisMessageListenerContainer redisContainer(
            RedisConnectionFactory connectionFactory,
            RedisSeatSubscriber subscriber) {

        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);
        container.addMessageListener(subscriber, new ChannelTopic("seat-updates"));
        return container;
    }
}
```

---