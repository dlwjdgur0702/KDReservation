# Redis 고급 기능 가이드

Redis의 기본을 익혔다면, 이제 고급 기능을 통해 예약 시스템을 더욱 강력하게 만들어볼까요?

---

## 📚 학습 가이드

이 문서들은 Redis 기본 개념([redis-guide-for-beginners.md](../redis-guide-for-beginners.md))을 이미 학습한 개발자를 대상으로 합니다.

### 학습 순서

```
1. Basic                   ← 첫 번째
   ↓
2. ZSet (Sorted Set)       ← 두 번째
   ↓
3. Pub/Sub                 ← 세 번째
   ↓
4. Stream                  ← 네 번째
   ↓
5. Cluster/Sentinel        ← 마지막 (운영 환경)
```

### 각 문서별 학습 시간

| 문서 | 주제 | 예상 시간 | 난이도 |
|------|------|-----------|--------|
| [redis-guide-for-beginners.md](./redis-guide-for-beginners.md) | 기초 가이드 | 30분 | ⭐ |
| [zset-guide.md](./zset-guide.md) | 순위가 있는 데이터 구조 | 30분 | ⭐⭐ |
| [pubsub-guide.md](./pubsub-guide.md) | 실시간 메시징 | 25분 | ⭐⭐ |
| [stream-guide.md](./stream-guide.md) | 이벤트 로그 & 메시지 큐 | 35분 | ⭐⭐⭐ |
| [cluster-guide.md](./cluster-guide.md) | 고가용성 & 확장성 | 40분 | ⭐⭐⭐⭐ |

---

## 🎯 이 문서들로 무엇을 할 수 있나요?

### ZSet (Sorted Set)

```
예약 시스템 활용:
├── 대기열 순위 관리 (먼저 온 사람이 먼저!)
├── 인기 시간대 순위 (언제 제일 붐비는지?)
└── VIP 회원 우선순위 (등급별로 다르게)
```

### Pub/Sub

```
예약 시스템 활용:
├── 실시간 좌석 현황 알림 (지금 자리가 생겼어요!)
├── 대기열 차례 알림 (당신의 차례가 왔습니다)
└── 예약 만료 알림 (예약 시간이 곧 다가옵니다)
```

### Stream

```
예약 시스템 활용:
├── 예약 이벤트 로그 (누가 언제 예약했는지)
├── 좌석 상태 변경 이력 (좌석의 모든 역사)
└── 감사 로그 (무슨 일이 일어났는지 기록)
```

### Cluster/Sentinel

```
운영 환경 활용:
├── 서버가 죽어도 계속 돌아가기 (고가용성)
├── 데이터를 여러 서버에 나누어 저장 (확장성)
└── 자동 장애 복구 (마스터가 죽으면 슬레이브가 대신)
```

---

## 📋 전제 조건

이 문서들을 이해하기 위해 먼저 알아야 할 것들:

- ✅ Redis 기본 개념 (Key-Value, String, List, Set, Hash)
- ✅ Spring Boot 기본 설정
- ✅ RedisTemplate 사용법
- ✅ 예약 시스템의 기본 흐름 이해

---

## 🚀 빠른 시작

어디서부터 시작할지 모르겠다면?

1. **대기열 기능**이 필요하면 → [zset-guide.md](./zset-guide.md)
2. **실시간 알림**이 필요하면 → [pubsub-guide.md](./pubsub-guide.md)
3. **이벤트 기록**이 필요하면 → [stream-guide.md](./stream-guide.md)
4. **운영 환경 구축**이 필요하면 → [cluster-guide.md](./cluster-guide.md)

---

## 💡 팁

- 각 문서는 독립적으로 읽을 수 있습니다
- 코드 예제는 복사해서 바로 사용할 수 있습니다
- 비유와 그림을 통해 쉽게 이해할 수 있습니다
- 모든 예제는 예약 시스템과 연관되어 있습니다

---

> **참고:** 먼저 [redis-guide-for-beginners.md](../redis-guide-for-beginners.md)를 읽지 않으셨다면, 먼저 기본 개념을 학습하는 것을 추천합니다!

---

작성일: 2026년 2월 26일
