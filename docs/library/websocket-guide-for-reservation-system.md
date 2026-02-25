# WebSocket 실시간 통신 가이드

## 목차

1. [WebSocket 기본 개념](#1-websocket-기본-개념)
2. [HTTP vs WebSocket](#2-http-vs-websocket)
3. [STOMP 프로토콜](#3-stomp-프로토콜)
4. [Spring Boot WebSocket 설정](#4-spring-boot-websocket-설정)
5. [메시지 핸들러 구현](#5-메시지-핸들러-구현)
6. [프로젝트 적용: 좌석 상태 브로드캐스트](#6-프로젝트-적용-좌석-상태-브로드캐스트)
7. [Redis Pub/Sub 연동](#7-redis-pubsub-연동)
8. [프론트엔드 연동](#8-프론트엔드-연동)
9. [실전 팁과 주의사항](#9-실전-팁과-주의사항)

---

## 1. WebSocket 기본 개념

### WebSocket이란?

**WebSocket**은 단일 TCP 연결上进行 전이중 통신을 제공하는 프로토콜입니다.

```
┌─────────────────────────────────────────────────────────────┐
│                    Traditional HTTP                         │
├─────────────────────────────────────────────────────────────┤
│  Client ──request──> Server                                 │
│          <───response──                                      │
│  (연결 유지 안 함, 매 요청마다 새 연결)                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     WebSocket                               │
├─────────────────────────────────────────────────────────────┤
│  Client ══════════ Handshake ══════════> Server             │
│         <═════════════════════════════════                  │
│         ════持续的双向通信════>                              │
│         <══════════════════════                              │
│  (단일 연결에서 계속 양방향 통신)                            │
└─────────────────────────────────────────────────────────────┘
```

### 핵심 특징

| 특징 | 설명 |
|------|------|
| **전이중 통신** | 클라이언트와 서버가 동시에 메시지를 주고받을 수 있음 |
| **지속적 연결** | 한 번 연결하면 계속 유지 (재연결 불필요) |
| **낮은 지연** | HTTP 헤더 오버헤드가 없어 빠름 |
| **실시간성** | 서버가 클라이언트에게 즉시 푸시 가능 |

---

## 2. HTTP vs WebSocket

### 비교표

| 항목 | HTTP (Polling) | WebSocket |
|------|----------------|-----------|
| **연결 방식** | 요청마다 새 연결 | 단일 지속 연결 |
| **통신 방향** | Client → Server (단방향) | 양방향 |
| **서버 푸시** | 불가능 (폴링 필요) | 즉시 가능 |
| **오버헤드** | 매번 HTTP 헤더 전송 | 최소한의 프레임 |
| **지연 시간** | 높음 (폴링 간격 의존) | 매우 낮음 |
| **서버 부하** | 높음 (빈번한 요청) | 낮음 |

### 예약 시스템에서의 차이

```java
// ❌ HTTP Polling 방식 (비효율적)
// 클라이언트가 1초마다 좌석 상태 요청
while (true) {
    ResponseEntity<SeatStatus> response = restTemplate.getForEntity(
        "/api/schedules/{id}/seats/status", SeatStatus.class, scheduleId
    );
    // 매번 HTTP 연결 생성, 응답, 종료 반복
    Thread.sleep(1000);
}

// ✅ WebSocket 방식 (효율적)
// 연결 한 번으로 실시간 업데이트 수신
stompClient.connect(url, new StompSessionHandlerAdapter() {
    @Override
    public void afterConnected(StompSession session, StompHeaders headers) {
        session.subscribe("/topic/seats/" + scheduleId, this);
        // 서버가 변화가 있을 때만 메시지 전송
    }
});
```

---

## 3. STOMP 프로토콜

### STOMP란?

**STOMP** (Simple Text Oriented Messaging Protocol)은 WebSocket 위에서 동작하는 메시징 프로토콜입니다.

### 기본 개념

```
┌─────────────────────────────────────────────────────────────┐
│                     STOMP Architecture                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│    Client ──SEND──> ┌─────────────┐ ───PUBLISH──> Broker     │
│                    │   STOMP      │                      │
│    Client <──SUB─   │  Over WS     │ <──BROADCAST── Broker   │
│                    └─────────────┘                          │
│                                                              │
│   DESTINATION                   │                           │
│   /topic/seats/123              │  PUB/SUB 패턴             │
│   /user/queue/reservation       │  1:1 메시징              │
│   /app/seats/lock               │  Client → Server          │
└─────────────────────────────────────────────────────────────┘
```

### 목적지(Destination) 패턴

| 접두사 | 패턴 | 용도 |
|--------|------|------|
| `/topic/` | Pub/Sub | 모든 구독자에게 브로드캐스트 |
| `/queue/` | 1:1 | 특정 사용자에게만 전송 |
| `/app/` | Client → Server | 클라이언트가 서버에 메시지 전송 |
| `/user/` | User-specific | 특정 사용자 전용 |

### STOMP 메시지 구조

```text
SEND
destination:/app/seats/lock
content-type:application/json

{"scheduleId": 123, "seatId": 456, "userId": 789}
^@

SUBSCRIBE
id:sub-1
destination:/topic/seats/123

MESSAGE
destination:/topic/seats/123
content-type:application/json

{"seatId": 456, "status": "LOCKED", "userId": 789}
^@
```

---

## 4. Spring Boot WebSocket 설정

### 의존성 추가

```gradle
// build.gradle
dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-websocket'
    implementation 'org.springframework.boot:spring-boot-starter-reactor-netty' // Netty 지원
}
```

### WebSocket 설정 클래스

```java
package com.team_tree.urmole.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // /topic, /queue 접두사는 메시지 브로커가 처리
        config.enableSimpleBroker("/topic", "/queue");

        // /app 접두사는 @MessageMapping이 있는 핸들러로 라우팅
        config.setApplicationDestinationPrefixes("/app");

        // 사용자별 목적지 접두사 (선택)
        config.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // WebSocket 엔드포인트 등록
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");  // CORS 설정 (프로덕션에서는 제한 필요)
    }
}
```

### RabbitMQ/Redis 브로커 사용 (권장)

```java
@Override
public void configureMessageBroker(MessageBrokerRegistry config) {
    // 간단한 브로커 대신 외부 메시지 브로커 사용
    config.enableStompBrokerRelay("/topic", "/queue")
            .setRelayHost("localhost")
            .setRelayPort(61613)
            .setClientLogin("guest")
            .setClientPasscode("guest");

    config.setApplicationDestinationPrefixes("/app");
}
```

---

## 5. 메시지 핸들러 구현

### DTO 클래스

```java
package com.team_tree.urmole.domain.seat.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatStatusMessage {
    private Long scheduleId;
    private Long seatId;
    private SeatStatus status;        // AVAILABLE, LOCKED, SOLD
    private Long lockedBy;            // 락을 건 사용자 ID
    private Long timestamp;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatLockRequest {
    private Long scheduleId;
    private Long seatId;
    private Long userId;
}
```

### 메시지 컨트롤러

```java
package com.team_tree.urmole.domain.seat.controller;

import com.team_tree.urmole.domain.seat.dto.SeatLockRequest;
import com.team_tree.urmole.domain.seat.service.SeatService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class SeatWebSocketController {

    private final SeatService seatService;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * 클라이언트가 좌석 락 요청
     * Client sends to: /app/seats/lock
     */
    @MessageMapping("/seats/lock")
    public void lockSeat(SeatLockRequest request,
                         @Header("simpSessionId") String sessionId) {
        // 좌석 락 처리
        boolean locked = seatService.lockSeat(
            request.getScheduleId(),
            request.getSeatId(),
            request.getUserId()
        );

        if (locked) {
            // 모든 구독자에게 상태 변경 브로드캐스트
            SeatStatusMessage message = SeatStatusMessage.builder()
                .scheduleId(request.getScheduleId())
                .seatId(request.getSeatId())
                .status(SeatStatus.LOCKED)
                .lockedBy(request.getUserId())
                .timestamp(System.currentTimeMillis())
                .build();

            messagingTemplate.convertAndSend(
                "/topic/seats/" + request.getScheduleId(),
                message
            );
        }
    }

    /**
     * 특정 사용자에게만 메시지 전송
     */
    public void notifyUser(Long userId, String message) {
        messagingTemplate.convertAndSendToUser(
            userId.toString(),
            "/queue/reservation",
            message
        );
    }
}
```

### SimpMessagingTemplate 사용

```java
@Service
@RequiredArgsConstructor
public class SeatEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    // 1. 전체 브로드캐스트
    public void broadcastSeatStatus(Long scheduleId, SeatStatusMessage message) {
        messagingTemplate.convertAndSend(
            "/topic/seats/" + scheduleId,
            message
        );
    }

    // 2. 특정 사용자에게 전송
    public void sendToUser(Long userId, Object message) {
        messagingTemplate.convertAndSendToUser(
            userId.toString(),
            "/queue/reservation",
            message
        );
    }

    // 3. 세션에 직접 전송
    public void sendToSession(String sessionId, Object message) {
        messagingTemplate.convertAndSend(
            "/queue/sessions/" + sessionId,
            message
        );
    }
}
```

---

## 6. 프로젝트 적용: 좌석 상태 브로드캐스트

### 좌석 상태 변화 감지

```java
package com.team_tree.urmole.domain.seat.service;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatStatus;
import com.team_tree.urmole.domain.seat.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SeatService {

    private final SeatRepository seatRepository;
    private final SeatEventPublisher eventPublisher;

    @Transactional
    public boolean lockSeat(Long scheduleId, Long seatId, Long userId) {
        Seat seat = seatRepository.findById(seatId)
            .orElseThrow(() -> new IllegalArgumentException("좌석 없음"));

        // 락 가능 여부 확인
        if (seat.getSeatStatus() != SeatStatus.AVAILABLE) {
            return false;
        }

        // 좌석 상태 변경
        seat.setSeatStatus(SeatStatus.LOCKED);
        seat.setLockedAt(LocalDateTime.now());
        seat.setLockedBy(userId);
        seatRepository.save(seat);

        // WebSocket 이벤트 발행
        eventPublisher.publishSeatStatusChange(scheduleId, seat);

        return true;
    }

    @Transactional
    public void unlockSeat(Long scheduleId, Long seatId) {
        Seat seat = seatRepository.findById(seatId)
            .orElseThrow(() -> new IllegalArgumentException("좌석 없음"));

        seat.setSeatStatus(SeatStatus.AVAILABLE);
        seat.setLockedAt(null);
        seat.setLockedBy(null);
        seatRepository.save(seat);

        // WebSocket 이벤트 발행
        eventPublisher.publishSeatStatusChange(scheduleId, seat);
    }
}
```

### 이벤트 발행자

```java
package com.team_tree.urmole.domain.seat.service;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.dto.SeatStatusMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SeatEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void publishSeatStatusChange(Long scheduleId, Seat seat) {
        SeatStatusMessage message = SeatStatusMessage.builder()
            .scheduleId(scheduleId)
            .seatId(seat.getId())
            .status(seat.getSeatStatus())
            .lockedBy(seat.getLockedBy())
            .timestamp(System.currentTimeMillis())
            .build();

        // 해당 회차의 모든 구독자에게 브로드캐스트
        messagingTemplate.convertAndSend(
            "/topic/seats/" + scheduleId,
            message
        );
    }

    public void publishMultipleSeatsStatus(Long scheduleId, List<Seat> seats) {
        List<SeatStatusMessage> messages = seats.stream()
            .map(seat -> SeatStatusMessage.builder()
                .scheduleId(scheduleId)
                .seatId(seat.getId())
                .status(seat.getSeatStatus())
                .lockedBy(seat.getLockedBy())
                .timestamp(System.currentTimeMillis())
                .build())
            .toList();

        messagingTemplate.convertAndSend(
            "/topic/seats/" + scheduleId + "/bulk",
            messages
        );
    }
}
```

### 예약 완료 시 알림

```java
@Service
@RequiredArgsConstructor
public class ReservationService {

    private final SeatEventPublisher eventPublisher;

    @Transactional
    public Reservation createReservation(Long userId, Long scheduleId, List<Long> seatIds) {
        // 예약 로직...

        // 개별 사용자에게 예약 완료 알림
        eventPublisher.sendReservationNotification(userId, reservation);

        return reservation;
    }
}
```

---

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

## 8. 프론트엔드 연동

### WebSocket 클라이언트 설정

```javascript
// npm install @stomp/stompjs sockjs-client

import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class SeatWebSocketService {
  constructor() {
    this.client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    this.client.onConnect = () => {
      console.log('WebSocket 연결됨');
      this.onConnected();
    };

    this.client.onStompError = (frame) => {
      console.error('STOMP 에러:', frame);
    };
  }

  connect() {
    this.client.activate();
  }

  disconnect() {
    this.client.deactivate();
  }

  // 좌석 상태 구독
  subscribeToSeatStatus(scheduleId, callback) {
    this.subscription = this.client.subscribe(
      `/topic/seats/${scheduleId}`,
      (message) => {
        const seatUpdate = JSON.parse(message.body);
        callback(seatUpdate);
      }
    );
  }

  // 개별 알림 구독
  subscribeToNotifications(userId, callback) {
    this.client.subscribe(
      `/user/queue/reservation`,
      (message) => {
        const notification = JSON.parse(message.body);
        callback(notification);
      }
    );
  }

  // 좌석 락 요청
  lockSeat(scheduleId, seatId, userId) {
    this.client.publish({
      destination: '/app/seats/lock',
      body: JSON.stringify({
        scheduleId,
        seatId,
        userId,
      }),
    });
  }

  onConnected() {
    // 연결 후 초기화 로직
  }
}

export default new SeatWebSocketService();
```

### React 컴포넌트 예시

```jsx
import { useEffect, useState } from 'react';
import webSocketService from '../services/webSocketService';

function SeatMap({ scheduleId, userId }) {
  const [seats, setSeats] = useState([]);

  useEffect(() => {
    // WebSocket 연결
    webSocketService.connect();

    // 좌석 상태 구독
    webSocketService.subscribeToSeatStatus(scheduleId, (update) => {
      setSeats(prev => prev.map(seat =>
        seat.id === update.seatId
          ? { ...seat, status: update.status, lockedBy: update.lockedBy }
          : seat
      ));
    });

    return () => {
      webSocketService.disconnect();
    };
  }, [scheduleId]);

  const handleSeatClick = (seat) => {
    if (seat.status === 'AVAILABLE') {
      webSocketService.lockSeat(scheduleId, seat.id, userId);
    }
  };

  return (
    <div className="seat-map">
      {seats.map(seat => (
        <div
          key={seat.id}
          className={`seat seat-${seat.status.toLowerCase()}`}
          onClick={() => handleSeatClick(seat)}
        >
          {seat.rowName}-{seat.seatNumber}
        </div>
      ))}
    </div>
  );
}
```

---

## 9. 실전 팁과 주의사항

### 연결 관리

```java
@Component
public class WebSocketEventListener {

    private static final Logger logger = LoggerFactory.getLogger(WebSocketEventListener.class);

    // 연결 성공
    @EventListener
    public void handleWebSocketConnectListener(SessionConnectedEvent event) {
        logger.info("새 WebSocket 연결: {}", event.getMessage().getHeaders());
    }

    // 연결 해제
    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());

        String sessionId = headerAccessor.getSessionId();
        logger.info("WebSocket 연결 해제: {}", sessionId);

        // 사용자의 잠긴 좌석 해제 로직
        // releaseUserLocks(sessionId);
    }
}
```

### 재연결 전략 (프론트엔드)

```javascript
class ResilientWebSocketService {
  constructor() {
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }

  connect() {
    this.client.onWebSocketClose = () => {
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        setTimeout(() => {
          this.reconnectAttempts++;
          this.connect();
        }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts)); // 지수 백오프
      }
    };
    this.client.activate();
  }
}
```

### 메시지 전송 최적화

```java
// ❌ 매번 개별 전송 (비효율)
for (Seat seat : seats) {
    messagingTemplate.convertAndSend("/topic/seats/" + scheduleId, seat);
}

// ✅ 대량 전송 (효율적)
List<SeatStatusMessage> messages = seats.stream()
    .map(this::toMessage)
    .collect(Collectors.toList());

messagingTemplate.convertAndSend(
    "/topic/seats/" + scheduleId + "/bulk",
    messages
);
```

### 보안 고려사항

| 항목 | 권장 사항 |
|------|-----------|
| **인증** | WebSocket 핸드셰이크 시 JWT 토큰 검증 |
| **인가** | 채널 구독 전 사용자 권한 확인 |
| **메시지 검증** | 수신 메시지의 형식과 값 검증 |
| **Rate Limiting** | 메시지 발행 빈도 제한 |
| **CORS** | 프로덕션에서는 특정 도메인만 허용 |

### JWT 인증 연동

```java
@Configuration
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);

                if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String token = accessor.getFirstNativeHeader("Authorization");
                    if (token != null && token.startsWith("Bearer ")) {
                        // JWT 검증 로직
                        // validateToken(token.substring(7));
                    }
                }
                return message;
            }
        });
    }
}
```

### 모니터링

```java
@Component
public class WebSocketMetrics {

    private final AtomicInteger activeConnections = new AtomicInteger(0);
    private final AtomicLong messagesSent = new AtomicLong(0);
    private final AtomicLong messagesReceived = new AtomicLong(0);

    @EventListener
    public void onConnect(SessionConnectedEvent event) {
        activeConnections.incrementAndGet();
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        activeConnections.decrementAndGet();
    }

    public int getActiveConnections() {
        return activeConnections.get();
    }
}
```

---

## 요약

| 주제 | 핵심 내용 |
|------|----------|
| **WebSocket** | 단일 TCP 연결에서 양방향 실시간 통신 제공 |
| **STOMP** | WebSocket 위에서 동작하는 메시징 프로토콜 |
| **Spring WebSocket** | `@EnableWebSocketMessageBroker`로 활성화 |
| **목적지 패턴** | `/topic`(브로드캐스트), `/queue`(1:1), `/app`(클→서버) |
| **다중 서버** | Redis Pub/Sub으로 메시지 전파 필요 |
| **재연결** | 프론트엔드에서 지수 백오프 전략 권장 |
| **보안** | JWT 인증, 인가, 메시지 검증 필수 |
