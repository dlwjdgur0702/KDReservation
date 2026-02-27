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