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