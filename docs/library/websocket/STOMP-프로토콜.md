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