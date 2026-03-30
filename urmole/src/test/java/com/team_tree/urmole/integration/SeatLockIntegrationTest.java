package com.team_tree.urmole.integration;

import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.messaging.converter.MappingJackson2MessageConverter;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

/**
 * 좌석 락 통합 테스트
 *
 * 테스트 실행 전 필수 사항:
 * 1. Redis가 localhost:16379 포트에서 실행 중이어야 함
 *    - redis-server --port 16379
 *    - 또는: docker run -d -p 16379:6379 redis:7-alpine
 *
 * 2. Kafka가 localhost:9092 포트에서 실행 중이어야 함
 *    - docker-compose up -d kafka zookeeper
 *
 * 테스트 실행 방법:
 * ./gradlew test --tests SeatLockIntegrationTest -DrunIntegrationTests=true
 *
 * IntelliJ에서 실행 시 VM 옵션 추가:
 * -DrunIntegrationTests=true
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@TestPropertySource(locations = "classpath:application-test.yml")
@EnabledIfSystemProperty(named = "runIntegrationTests", matches = "true", disabledReason = "Integration tests require Redis and Kafka to be running")
class SeatLockIntegrationTest {

    @LocalServerPort
    private int port;

    private WebSocketStompClient stompClient;

    private static final long TEST_TIMEOUT_SECONDS = 10;

    @BeforeEach
    void setUp() {
        // WebSocket STOMP 클라이언트 설정
        StandardWebSocketClient webSocketClient = new StandardWebSocketClient();
        stompClient = new WebSocketStompClient(webSocketClient);
        stompClient.setMessageConverter(new MappingJackson2MessageConverter());
    }

    @Test
    @DisplayName("WebSocket 연결 테스트")
    void testWebSocketConnection() throws Exception {
        // Given
        String wsUrl = "ws://localhost:" + port + "/ws";
        AtomicBoolean connected = new AtomicBoolean(false);

        // When
        StompSession session = stompClient.connectAsync(wsUrl, new StompSessionHandlerAdapter() {})
                .get(TEST_TIMEOUT_SECONDS, SECONDS);

        connected.set(session.isConnected());

        // Then
        assertThat(connected.get()).isTrue();
        System.out.println("[TEST] WebSocket 연결 성공: " + wsUrl);
    }

    @Test
    @DisplayName("좌석 락 메시지 전송 및 Redis Pub/Sub 수신 테스트")
    void testSeatLockMessageSendAndReceive() throws Exception {
        // Given
        String wsUrl = "ws://localhost:" + port + "/ws";
        Long userId = 1L;
        Long scheduleId = 100L;
        Long sectionId = 10L;
        Long seatId = 1000L;

        AtomicReference<String> response = new AtomicReference<>();

        StompSession session = stompClient.connectAsync(wsUrl, new StompSessionHandlerAdapter() {})
                .get(TEST_TIMEOUT_SECONDS, SECONDS);

        // 구독 설정 (Redis Pub/Sub 메시지 수신용)
        String topic = "/topic/stadium/" + scheduleId + "/section/" + sectionId;
        session.subscribe(topic, new StompFrameHandler() {
            @Override
            public Class<?> getPayloadType(StompHeaders headers) {
                return String.class;
            }

            @Override
            public void handleFrame(StompHeaders headers, Object payload) {
                System.out.println("[TEST] Received message on topic " + topic + ": " + payload);
                response.set((String) payload);
            }
        });

        // When - 좌석 락 메시지 전송
        String destination = "/app/" + userId + "/schedules/" + scheduleId + "/sections/" + sectionId + "/lock/" + seatId;

        // 테스트용 인증 설정
        setupTestAuthentication(userId);

        session.send(destination, null);
        System.out.println("[TEST] 좌석 락 메시지 전송: " + destination);

        // Then - 메시지 수신 대기
        await().atMost(5, SECONDS).until(() -> response.get() != null);

        assertThat(response.get()).isNotNull();
        System.out.println("[TEST] 좌석 락 메시지 전송 및 수신 성공");
    }

    @Test
    @DisplayName("여러 좌석 연속 락 테스트")
    void testMultipleSeatLocks() throws Exception {
        // Given
        String wsUrl = "ws://localhost:" + port + "/ws";
        Long userId = 1L;
        Long scheduleId = 100L;
        Long sectionId = 10L;

        StompSession session = stompClient.connectAsync(wsUrl, new StompSessionHandlerAdapter() {})
                .get(TEST_TIMEOUT_SECONDS, SECONDS);

        AtomicReference<String> response = new AtomicReference<>();
        String topic = "/topic/stadium/" + scheduleId + "/section/" + sectionId;
        session.subscribe(topic, new StompFrameHandler() {
            @Override
            public Class<?> getPayloadType(StompHeaders headers) {
                return String.class;
            }

            @Override
            public void handleFrame(StompHeaders headers, Object payload) {
                System.out.println("[TEST] Received: " + payload);
                response.set((String) payload);
            }
        });

        setupTestAuthentication(userId);

        // When - 3개의 좌석을 연속으로 락
        for (int i = 1; i <= 3; i++) {
            Long seatId = (long) (2000 + i);
            String destination = "/app/" + userId + "/schedules/" + scheduleId + "/sections/" + sectionId + "/lock/" + seatId;

            response.set(null);
            session.send(destination, null);

            // 각 메시지 수신 대기
            await().atMost(3, SECONDS).until(() -> response.get() != null);
            System.out.println("[TEST] 좌석 " + seatId + " 락 성공");
        }

        // Then - 모든 좌석이 락되어야 함
        System.out.println("[TEST] 다중 좌석 락 테스트 완료");
    }

    /**
     * 테스트용 인증 설정
     * SecurityConfig에서 현재 인증이 비활성화되어 있지만,
     * @PreAuthorize 어노테이션이 활성화된 경우를 대비
     */
    private void setupTestAuthentication(Long userId) {
        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        userId,
                        null,
                        java.util.Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
                );
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
}
