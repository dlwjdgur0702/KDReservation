# Redis 고급 기능 가이드 디자인 문서

**작성일:** 2026년 2월 26일
**작성자:** Claude
**상태:** 디자인 승인 완료

---

## 1. 개요

### 1.1 목적

Redis의 고급 기능들(ZSet, Pub/Sub, Stream, Cluster/Sentinel)을 예약 시스템(KDReservation)과 연관지어 쉽게 설명하는 문서를 작성한다.

### 1.2 대상 독자

- Redis 기본 개념을 학습한 개발자
- 예약 시스템에 실시간 기능을 추가하고 싶은 개발자
- 분산 시스템 아키텍처를 설계하는 개발자

---

## 2. 폴더 구조

```
docs/library/redis-advanced/
├── README.md                 # 통합 인덱스
├── zset-guide.md            # ZSet 심화 가이드
├── pubsub-guide.md          # Pub/Sub 심화 가이드
├── stream-guide.md          # Stream 심화 가이드
└── cluster-guide.md         # Cluster/Sentinel 심화 가이드
```

---

## 3. 각 문서 상세 설계

### 3.1 README.md (통합 인덱스)

**목적:** 각 문서의 개요와 학습 순서 제공

**구성:**
- 문서 개요 및 학습 순서
- 각 주제별 예상 학습 시간
- 전제 조건 (기초 Redis 지식)

---

### 3.2 zset-guide.md (Sorted Set)

**개념 비유:** 순위표/리더보드 - 점수별로 정렬된 명단

**기술적 내용:**
- ZSet 자료구조의 내부 구조 (Skip List)
- 기본 명령어: ZADD, ZRANGE, ZRANK, ZSCORE 등
- Score 기반 정렬 원리

**예약 시스템 활용 예시:**
1. **대기열 순위 관리**
   - 먼저 신청한 순서대로 좌석 배정
   - 타임스탬프를 Score로 활용
2. **인기 시간대 순위**
   - 예약이 많은 시간대 순위 표시
3. **VIP 회원 우선순위**
   - 회원 등급별 가중치 부여

**Spring Boot 코드:**
- ZSetService 구현
- 대기열 추가/조회/삭제 기능
- 순위 조회 기능

---

### 3.3 pubsub-guide.md (Pub/Sub)

**개념 비유:** 라디오 방송국 - 누구나 채널을 구독하고 메시지 수신

**기술적 내용:**
- 발행-구독(Publish-Subscribe) 패턴
- 기본 명령어: PUBLISH, SUBSCRIBE, PSUBSCRIBE
- 메시지 전달 방식 (Fire-and-Forget)

**예약 시스템 활용 예시:**
1. **좌석 예약 가능 알림**
   - 원하는 시간대가 생기면 알림 발송
2. **대기열 내 차례 알림**
   - 내 앞사람이 예약을 취소하면 알림
3. **예약 만료 알림**
   - 예약 시간 다가오면 알림

**Spring Boot 코드:**
- Redis Message Listener 구현
- 채널 구독 설정
- 메시지 발행 기능

---

### 3.4 stream-guide.md (Stream)

**개념 비유:** 이벤트 일지/감사 로그 - 시간 순서대로 기록된 로그

**기술적 내용:**
- Stream 자료구조의 내부 구조 (Radix Tree)
- 기본 명령어: XADD, XREAD, XGROUP, XACK
- Consumer Group 개념

**예약 시스템 활용 예시:**
1. **예약 생성/취소 이벤트 로그**
   - 모든 예약 이벤트 기록
2. **좌석 상태 변경 이력**
   - 좌석별 상태 변경 트래킹
3. **감사 로그**
   - 누가 언제 어떤 작업을 했는지 기록

**Spring Boot 코드:**
- Stream Producer 구현
- Stream Consumer 구현
- Consumer Group 설정

---

### 3.5 cluster-guide.md (Cluster/Sentinel)

**개념 비유:**
- **Sentinel:** 자동 복구 시스템 - 마스터가 죽으면 슬레이브가 마스터로 승격
- **Cluster:** 데이터 분산 저장 - 여러 서버에 데이터 나누어 저장

**기술적 내용:**
- Redis Sentinel (고가용성)
  - 마스터-슬레이브 복제
  - 자동 장애 복구 (Failover)
- Redis Cluster (확장성)
  - 데이터 샤딩 (Hash Slot)
  - 노드 간 통신 (Gossip Protocol)

**운영 시 주의사항:**
- Split-brain 문제 방지
- 네트워크 파티션 처리
- 모니터링 및 알림 설정

**Spring Boot 설정:**
- Sentinel 모드 설정
- Cluster 모드 설정
- Redisson 설정 예시

---

## 4. 문서 작성 스타일 가이드

### 4.1 쉬운 설명

- 초등학생도 이해할 수 있는 비유 사용
- 그림/다이어그램 적극 활용
- 복잡한 개념은 단순화해서 설명

### 4.2 코드 예제

- Spring Boot + RedisTemplate 기반
- 전체 코드를 복붙해도 작동하도록 작성
- 주석과 설명 충실히

### 4.3 예약 시스템 연관성

- 모든 예제를 예약 시스템으로 구체화
- 실제 프로젝트에 바로 적용 가능하도록

---

## 5. 성공 기준

- [ ] 모든 고급 기능이 예약 시스템과 연관되어 설명됨
- [ ] 코드 예제가 풍부하게 포함됨
- [ ] 비유와 그림을 통해 이해하기 쉬움
- [ ] 초급 가이드와 연결이 자연스러움
