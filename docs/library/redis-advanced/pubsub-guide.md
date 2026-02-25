# Redis Pub/Sub 심화 가이드

> **쉬운 비유:** Pub/Sub은 "라디오 방송국"과 같습니다. 방송국(Publisher)은 채널에 메시지를 보내고, 청취자(Subscriber)는 원하는 채널을 구독해서 메시지를 받습니다!

---

## 1. Pub/Sub이란 무엇인가요?

### 💡 쉬운 비유: "라디오 방송국"

```
┌─────────────────────────────────────────────────────────┐
│                 Redis Pub/Sub 시스템                    │
│                                                         │
│   📻 방송국 (Publisher)                                 │
│      │                                                  │
│      ├─▶ 채널: "seat:available"                         │
│      │      "123번 좌석이 비었습니다!"                  │
│      │                                                  │
│      └─▶ 채널: "queue:turn"                            │
│             "userA님의 차례가 왔습니다!"                │
│                                                         │
│   👂 청취자 (Subscriber)                                │
│      ├─ userA: "seat:available" 구독 중 📱             │
│      ├─ userB: "seat:available" 구독 중 📱             │
│      └─ userC: "queue:turn" 구독 중 📱                │
│                                                         │
│   👉 방송을 켜면(subscribe) 모두가 동시에 메시지 수신!  │
└─────────────────────────────────────────────────────────┘
```

### 🔍 기술적 정의

**Pub/Sub = Publish-Subscribe Pattern**

- **Publisher**: 메시지를 발행하는 주체
- **Subscriber**: 메시지를 구독하는 주체
- **Channel**: 메시지가 전달되는 경로
- **특징**: Fire-and-Forget (한 번 보내면 사라짐, 저장 안 됨)

---

## 2. Pub/Sub이 왜 필요한가요?

### 🎯 예약 시스템에서의 활용

| 상황 | Pub/Sub 활용 | 설명 |
|------|-------------|------|
| **좌석 알림** | 원하는 시간대가 생기면 알림 | 실시간으로 알림 전송 |
| **대기열 알림** | 내 앞사람이 취소하면 알림 | 대기 시간 단축 |
| **만료 알림** | 예약 시간 다가오면 알림 | 노쇼 방지 |
| **실시간 현황** | 좌석 상태 변경을 브로드캐스트 | 화면 동기화 |

### ⚡ Polling vs Pub/Sub

```
┌─────────────────────────────────────────────────────────┐
│  Polling (매번 물어보기) ❌ 비효율                     │
│                                                         │
│  클라이언트: "자리 생겼어요?" (1초 후)                  │
│  서버:   "아니요"                                      │
│  클라이언트: "자리 생겼어요?" (1초 후)                  │
│  서버:   "아니요"                                      │
│  클라이언트: "자리 생겼어요?" (1초 후)                  │
│  서버:   "네!"                                         │
│                                                         │
│  → 불필요한 요청이 너무 많음!                          │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Pub/Sub (알려주길 기다리기) ✅ 효율                   │
│                                                         │
│  클라이언트: "자리 생기면 알려주세요" (구독)            │
│  (아무것도 안 함)                                       │
│  서버:   "자리 났어요!" (알림)                         │
│                                                         │
│  → 필요할 때만 메시지 전송!                            │
└─────────────────────────────────────────────────────────┘
```

---

## 3. 기본 명령어

### 3.1 구독: SUBSCRIBE

```bash
# 채널 구독 시작
SUBSCRIBE seat:available

# 결과
Reading messages... (press Ctrl-C to quit)
1) "subscribe"    # 메시지 타입
2) "seat:available"  # 채널명
3) (integer) 1    # 구독 번호
```

### 3.2 발행: PUBLISH

```bash
# 메시지 발행
PUBLISH seat:available "123번 좌석이 비었습니다!"

# 결과
(integer) 2    # 메시지를 받은 구독자 수
```

### 3.3 패턴 구독: PSUBSCRIBE

```bash
# 패턴으로 구독 (seat:* 로 시작하는 모든 채널)
PSUBSCRIBE seat:*
```

### 3.4 구독 취소: UNSUBSCRIBE, PUNSUBSCRIBE

```bash
# 특정 채널 구독 취소
UNSUBSCRIBE seat:available

# 패턴 구독 취소
PUNSUBSCRIBE seat:*
```

---

## 4. 예약 시스템 실전 예제

### 🎯 예제 1: 실시간 좌석 알림

**시나리오:** 사용자가 원하는 좌석이 생기면 실시간으로 알림을 받습니다.

#### 아키텍처

```
┌─────────────────────────────────────────────────────────┐
│                 좌석 알림 시스템                        │
│                                                         │
│  [좌석 취소 이벤트]                                    │
│       │                                                 │
│       ▼                                                 │
│  ┌─────────────────┐                                   │
│  │  Publisher      │                                   │
│  │  (Cancellation  │                                   │
│  │   Service)      │                                   │
│  └────────┬────────┘                                   │
│           │ PUBLISH                                   │
│           ▼                                            │
│  ┌─────────────────────────────────────┐              │
│  │   Redis Channel: seat:available     │              │
│  │   Message: {"seatId": 123, ...}     │              │
│  └─────────────────────────────────────┘              │
│           │                                            │
│           ├────────────────────────────┐               │
│           ▼                            ▼               │
│  ┌────────────────┐          ┌────────────────┐       │
│  │  Subscriber 1  │          │  Subscriber 2  │       │
│  │  (WebSocket)   │          │  (WebSocket)   │       │
│  │  userA 연결    │          │  userB 연결    │       │
│  └────────────────┘          └────────────────┘       │
│       │                            │                   │
│       ▼                            ▼                   │
│  [WebSocket 알림 전송]    [WebSocket 알림 전송]        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### Spring Boot 구현

**Redis 메시지 리스너 설정:**

```java
package com.kdreservation.redis.config;

import com.kdreservation.redis.listener.SeatAvailableListener;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.listener.adapter.MessageListenerAdapter;

@Configuration
@RequiredArgsConstructor
public class RedisPubSubConfig {

    private final SeatAvailableListener seatAvailableListener;

    @Bean
    RedisMessageListenerContainer container(RedisConnectionFactory connectionFactory) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);

        // 좌석 가능 알림 채널 구독
        container.addMessageListener(
                new MessageListenerAdapter(seatAvailableListener, "onMessage"),
                new PatternTopic("seat:available")
        );

        // 대기열 차례 알림 채널 구독
        container.addMessageListener(
                new MessageListenerAdapter(seatAvailableListener, "onMessage"),
                new PatternTopic("queue:turn")
        );

        return container;
    }
}
```

**메시지 리스너:**

```java
package com.kdreservation.redis.listener;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kdreservation.websocket.service.WebSocketService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class SeatAvailableListener implements MessageListener {

    private final WebSocketService webSocketService;
    private final ObjectMapper objectMapper;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            String channel = new String(message.getChannel());
            String body = new String(message.getBody());

            log.info("Redis 메시지 수신 - Channel: {}, Message: {}", channel, body);

            // JSON 파싱
            RedisMessage redisMessage = objectMapper.readValue(body, RedisMessage.class);

            // 채널에 따라 다른 처리
            if (channel.startsWith("seat:available")) {
                handleSeatAvailable(redisMessage);
            } else if (channel.startsWith("queue:turn")) {
                handleQueueTurn(redisMessage);
            }

        } catch (Exception e) {
            log.error("메시지 처리 중 오류 발생", e);
        }
    }

    private void handleSeatAvailable(RedisMessage message) {
        log.info("좌석 가능 알림: seatId={}", message.getSeatId());

        // WebSocket으로 연결된 사용자들에게 알림
        webSocketService.sendToAll("/topic/seat/available", message);
    }

    private void handleQueueTurn(RedisMessage message) {
        log.info("대기열 차례 알림: userId={}, seatId={}",
                message.getUserId(), message.getSeatId());

        // 특정 사용자에게 알림
        webSocketService.sendToUser(message.getUserId(), "/topic/queue/turn", message);
    }

    // 메시지 DTO
    @lombok.Data
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class RedisMessage {
        private String type;
        private Long seatId;
        private String userId;
        private Long timestamp;
    }
}
```

**메시지 발행 서비스:**

```java
package com.kdreservation.redis.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class RedisPubService {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    /**
     * 좌석 가능 알림 발행
     *
     * @param seatId    좌석 ID
     */
    public void publishSeatAvailable(Long seatId) {
        try {
            Map<String, Object> message = new HashMap<>();
            message.put("type", "SEAT_AVAILABLE");
            message.put("seatId", seatId);
            message.put("timestamp", System.currentTimeMillis());

            String jsonMessage = objectMapper.writeValueAsString(message);

            // 모든 구독자에게 발행
            redisTemplate.convertAndSend("seat:available", jsonMessage);

            log.info("좌석 가능 알림 발행: seatId={}", seatId);

        } catch (Exception e) {
            log.error("메시지 발행 중 오류 발생", e);
        }
    }

    /**
     * 대기열 차례 알림 발행
     *
     * @param seatId    좌석 ID
     * @param userId    사용자 ID
     */
    public void publishQueueTurn(Long seatId, String userId) {
        try {
            Map<String, Object> message = new HashMap<>();
            message.put("type", "QUEUE_TURN");
            message.put("seatId", seatId);
            message.put("userId", userId);
            message.put("timestamp", System.currentTimeMillis());

            String jsonMessage = objectMapper.writeValueAsString(message);

            redisTemplate.convertAndSend("queue:turn", jsonMessage);

            log.info("대기열 차례 알림 발행: seatId={}, userId={}", seatId, userId);

        } catch (Exception e) {
            log.error("메시지 발행 중 오류 발생", e);
        }
    }

    /**
     * 예약 만료 임박 알림 발행
     *
     * @param seatId        좌석 ID
     * @param userId        사용자 ID
     * @param minutesLeft   남은 시간 (분)
     */
    public void publishExpirationWarning(Long seatId, String userId, int minutesLeft) {
        try {
            Map<String, Object> message = new HashMap<>();
            message.put("type", "EXPIRATION_WARNING");
            message.put("seatId", seatId);
            message.put("userId", userId);
            message.put("minutesLeft", minutesLeft);
            message.put("timestamp", System.currentTimeMillis());

            String jsonMessage = objectMapper.writeValueAsString(message);

            redisTemplate.convertAndSend("reservation:expiration", jsonMessage);

            log.info("예약 만료 알림 발행: seatId={}, userId={}, minutesLeft={}",
                    seatId, userId, minutesLeft);

        } catch (Exception e) {
            log.error("메시지 발행 중 오류 발생", e);
        }
    }

    /**
     * 좌석 상태 변경 알림 발행
     *
     * @param seatId    좌석 ID
     * @param status    새로운 상태
     */
    public void publishSeatStatusChange(Long seatId, String status) {
        try {
            Map<String, Object> message = new HashMap<>();
            message.put("type", "SEAT_STATUS_CHANGE");
            message.put("seatId", seatId);
            message.put("status", status);
            message.put("timestamp", System.currentTimeMillis());

            String jsonMessage = objectMapper.writeValueAsString(message);

            redisTemplate.convertAndSend("seat:status", jsonMessage);

            log.info("좌석 상태 변경 알림 발행: seatId={}, status={}", seatId, status);

        } catch (Exception e) {
            log.error("메시지 발행 중 오류 발생", e);
        }
    }
}
```

**사용 예시 (Service에서):**

```java
@Service
@RequiredArgsConstructor
public class ReservationService {

    private final RedisPubService redisPubService;

    /**
     * 예약 취소 처리
     */
    @Transactional
    public void cancelReservation(Long reservationId) {
        // 1. 예약 취소 로직
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new NotFoundException("예약을 찾을 수 없습니다"));

        reservation.cancel();
        reservationRepository.save(reservation);

        // 2. 좌석이 비었음을 알림
        redisPubService.publishSeatAvailable(reservation.getSeatId());

        log.info("예약 취소 완료 및 알림 발행: reservationId={}", reservationId);
    }

    /**
     * 대기열에서 다음 사람에게 알림
     */
    public void notifyNextInQueue(Long seatId) {
        // 대기열에서 첫 번째 사람 찾기
        String nextUserId = queueService.getFirstInQueue(seatId);

        if (nextUserId != null) {
            // 차례가 왔다고 알림
            redisPubService.publishQueueTurn(seatId, nextUserId);
        }
    }
}
```

---

### 🎯 예제 2: 다중 채널 구독 (패턴 매칭)

**시나리오:** 여러 좌석의 알림을 한 번에 구독합니다.

```java
@Slf4j
@Component
public class PatternTopicListener implements MessageListener {

    private final WebSocketService webSocketService;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        String channel = new String(message.getChannel());
        String body = new String(message.getBody());
        String patternStr = new String(pattern);

        log.info("패턴 구독 메시지 - Pattern: {}, Channel: {}, Message: {}",
                patternStr, channel, body);

        // 모든 seat:* 채널의 메시지 처리
        if (channel.startsWith("seat:")) {
            handleSeatMessage(channel, body);
        }
    }

    private void handleSeatMessage(String channel, String message) {
        // 채널에서 seatId 추출 (seat:123 -> 123)
        String seatId = channel.substring(5);

        // WebSocket으로 전달
        webSocketService.sendToAll("/topic/seat/" + seatId, message);
    }
}
```

**설정에서 패턴 구독 추가:**

```java
@Bean
RedisMessageListenerContainer container(RedisConnectionFactory connectionFactory) {
    RedisMessageListenerContainer container = new RedisMessageListenerContainer();
    container.setConnectionFactory(connectionFactory);

    // seat:* 패턴으로 모든 좌석 관련 메시지 구독
    container.addMessageListener(
            new MessageListenerAdapter(patternTopicListener),
            new PatternTopic("seat:*")
    );

    return container;
}
```

---

### 🎯 예제 3: 사용자별 개인 알림

**시나리오:** 각 사용자에게만 전달되는 개인 알림을 발행합니다.

```java
@Service
@RequiredArgsConstructor
public class PersonalNotificationService {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    /**
     * 특정 사용자에게 개인 알림 발행
     *
     * @param userId    사용자 ID
     * @param title     알림 제목
     * @param message   알림 내용
     */
    public void sendPersonalNotification(String userId, String title, String message) {
        try {
            // 사용자별 개인 채널
            String channel = "user:" + userId + ":notification";

            Map<String, Object> notification = new HashMap<>();
            notification.put("title", title);
            notification.put("message", message);
            notification.put("timestamp", System.currentTimeMillis());

            String jsonMessage = objectMapper.writeValueAsString(notification);

            redisTemplate.convertAndSend(channel, jsonMessage);

            log.info("개인 알림 발행: userId={}, title={}", userId, title);

        } catch (Exception e) {
            log.error("개인 알림 발행 중 오류 발생", e);
        }
    }

    /**
     * 대기열 순위 변경 알림
     */
    public void notifyRankChange(String userId, Long seatId, long newRank) {
        String title = "대기열 순위 변경";
        String message = String.format(
                "좌석 %d번 대기열 순위가 %d등으로 변경되었습니다.",
                seatId, newRank + 1
        );

        sendPersonalNotification(userId, title, message);
    }
}
```

**개인 채널 구독 (사용자 연결 시):**

```java
@Controller
public class WebSocketController {

    private final RedisMessageListenerContainer listenerContainer;

    /**
     * 사용자가 WebSocket 연결 시 개인 채널 구독
     */
    @MessageMapping("/user/connect")
    public void handleUserConnect(String userId) {
        // 사용자별 개인 채널 구독
        String personalChannel = "user:" + userId + ":notification";

        listenerContainer.addMessageListener(
                new MessageListenerAdapter(new PersonalMessageListener()),
                new ChannelTopic(personalChannel)
        );

        log.info("사용자 개인 채널 구독: userId={}", userId);
    }
}
```

---

## 5. WebSocket과 연동

**WebSocket 핸들러:**

```java
package com.kdreservation.websocket.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class SeatWebSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper;

    // userId -> WebSocketSession 매핑
    private final ConcurrentHashMap<String, WebSocketSession> sessions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String userId = getUserIdFromSession(session);
        sessions.put(userId, session);

        log.info("WebSocket 연결됨: userId={}", userId);

        // 개인 채널 구독 시작
        subscribeToPersonalChannel(userId);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        String userId = getUserIdFromSession(session);
        sessions.remove(userId);

        log.info("WebSocket 연결 종료: userId={}", userId);

        // 개인 채널 구독 해지
        unsubscribeFromPersonalChannel(userId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload();
        log.debug("WebSocket 메시지 수신: {}", payload);

        // 클라이언트로부터 메시지 처리
    }

    /**
     * 특정 사용자에게 메시지 전송
     */
    public boolean sendToUser(String userId, Object message) {
        WebSocketSession session = sessions.get(userId);

        if (session != null && session.isOpen()) {
            try {
                String jsonMessage = objectMapper.writeValueAsString(message);
                session.sendMessage(new TextMessage(jsonMessage));

                log.debug("사용자에게 메시지 전송: userId={}", userId);
                return true;

            } catch (Exception e) {
                log.error("메시지 전송 실패: userId={}", userId, e);
            }
        }

        return false;
    }

    /**
     * 모든 사용자에게 메시지 브로드캐스트
     */
    public void broadcast(Object message) {
        String jsonMessage;

        try {
            jsonMessage = objectMapper.writeValueAsString(message);
        } catch (Exception e) {
            log.error("메시지 직렬화 실패", e);
            return;
        }

        sessions.forEach((userId, session) -> {
            if (session.isOpen()) {
                try {
                    session.sendMessage(new TextMessage(jsonMessage));
                } catch (Exception e) {
                    log.error("브로드캐스트 실패: userId={}", userId, e);
                }
            }
        });

        log.debug("브로드캐스트 전송: recipients={}", sessions.size());
    }

    private String getUserIdFromSession(WebSocketSession session) {
        // 세션에서 userId 추출 (예: Principal 또는 Handshake에서)
        return session.getPrincipal() != null
                ? session.getPrincipal().getName()
                : session.getId();
    }

    private void subscribeToPersonalChannel(String userId) {
        // Redis 개인 채널 구독 로직
    }

    private void unsubscribeFromPersonalChannel(String userId) {
        // Redis 개인 채널 구독 해지 로직
    }
}
```

---

## 6. 주의사항 및 모범 사례

### ⚠️ 주의사항

1. **메시지는 저장되지 않습니다**
   - Pub/Sub은 Fire-and-Forget입니다
   - 구독자가 없으면 메시지가 사라집니다
   - 메시지 저장이 필요하면 Stream을 사용하세요

2. **구독자는 메시지를 받아야 합니다**
   - 메시지 처리가 오래 걸리면 다음 메시지가 밀릴 수 있습니다
   - 비동기로 처리하거나 별도 스레드 사용

3. **연결 해제 처리**
   - WebSocket 연결이 끊기면 구독도 해제해야 합니다
   - 안 그러면 메모리 누수 발생

4. **재연결 처리**
   - Redis 연결이 끊기면 자동으로 재연결되어야 합니다
   - 재연결 후 구독을 다시 설정해야 합니다

### ✅ 모범 사례

1. **채널 네이밍 규칙**
   ```java
   // 좋은 예
   "seat:available"           // 좌석 가능 알림
   "queue:turn"               // 대기열 차례
   "user:123:notification"    // 사용자별 개인 알림

   // 패턴 구독용
   "seat:*"                   // 모든 좌석 관련
   "user:*:notification"      // 모든 사용자 알림
   ```

2. **메시지 구조 표준화**
   ```json
   {
       "type": "SEAT_AVAILABLE",
       "seatId": 123,
       "userId": null,
       "timestamp": 1709289600000,
       "data": {}
   }
   ```

3. **에러 처리**
   ```java
   @Override
   public void onMessage(Message message, byte[] pattern) {
       try {
           // 메시지 처리
       } catch (JsonProcessingException e) {
           log.error("JSON 파싱 실패: {}", message.getBody());
       } catch (Exception e) {
           log.error("메시지 처리 실패", e);
       }
   }
   ```

4. **메시지 크지 않게 유지**
   - 메시지는 가능한 작게 유지하세요
   - 대량 데이터는 ID만 보내고, 클라이언트가 조회하게 하세요

---

## 7. Pub/Sub vs Stream vs Kafka

| 특징 | Pub/Sub | Stream | Kafka |
|------|---------|--------|-------|
| **메시지 저장** | ❌ 저장 안 됨 | ✅ 일정 기간 저장 | ✅ 오래 저장 |
| **소비자 그룹** | ❌ 없음 | ✅ 지원 | ✅ 지원 |
| **메시지 재처리** | ❌ 불가능 | ✅ 가능 | ✅ 가능 |
| **복잡도** | ⭐ 단순 | ⭐⭐ 중간 | ⭐⭐⭐ 복잡 |
| **적합한 용도** | 실시간 알림 | 이벤트 로그 | 대량 이벤트 처리 |

---

## 8. 요약 정리

```
┌─────────────────────────────────────────────────────┐
│                 Pub/Sub 요약                        │
├─────────────────────────────────────────────────────┤
│  📌 개념: 발행-구독 패턴 (라디오 방송국)             │
│                                                     │
│  🎯 주요 용도:                                      │
│     • 실시간 알림                                    │
│     • 브로드캐스트                                  │
│     • 이벤트 알림                                    │
│                                                     │
│  ⚡ 주요 명령어:                                    │
│     • PUBLISH    - 메시지 발행                      │
│     • SUBSCRIBE  - 채널 구독                        │
│     • PSUBSCRIBE - 패턴 구독                        │
│     • UNSUBSCRIBE - 구독 취소                       │
│                                                     │
│  ⚠️ 주의사항:                                       │
│     • 메시지는 저장되지 않음 (Fire-and-Forget)     │
│     • 구독자가 없으면 메시지 소멸                   │
│     • 연결 관리 중요                                │
│                                                     │
│  💡 예약 시스템 활용:                               │
│     • 좌석 가능 실시간 알림                         │
│     • 대기열 차례 알림                              │
│     • 예약 만료 알림                                │
│     • 실시간 좌석 상태 브로드캐스트                 │
└─────────────────────────────────────────────────────┘
```

---

## 📚 더 알아보기

- [Redis Pub/Sub 공식 문서](https://redis.io/docs/manual/pubsub/)
- [Spring Data Redis Pub/Sub](https://docs.spring.io/spring-data/redis/docs/current/reference/html/#pubsub)

---

> 작성일: 2026년 2월 26일
>
> Pub/Sub은 실시간 알림에 가장 적합한 Redis 기능입니다. WebSocket과 함께 사용하면 강력한 실시간 시스템을 구축할 수 있습니다!
