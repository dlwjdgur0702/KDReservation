# 대규모 홀 실시간 예약 시스템 설계

## 개요

대규모 공연장(스포츠 경기장, 콘서트 홀 등)을 위한 실시간 좌석 예약 시스템 설계 문서입니다.

## 1. 핵심 요구사항

| 항목 | 내용 |
|-----|------|
| **타겟 도메인** | 대규모 홀 (스포츠 경기, 뮤지컬, 콘서트) |
| **좌석 선택** | 개별 좌석 선택 방식 |
| **예약 방식** | 선착순 예약 (경쟁적 예약) |
| **동시성 제어** | 선택 시 즉시 잠금 (비관적 락) |
| **결제 타이머** | 10분 내 결제 |
| **실시간 연동** | WebSocket/SSE |
| **예상 규모** | 대규모 (수십만 명 동시 접속) |

## 2. 시스템 아키텍처

### 전체 구조

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                            │
│                    (React Web App + Mobile)                     │
└────────────────────────────┬────────────────────────────────────┘
                             │ WebSocket + HTTP
┌────────────────────────────▼────────────────────────────────────┐
│                      API Gateway Layer                           │
│              (Nginx/Load Balancer + Spring Cloud Gateway)        │
└────────────────────────────┬────────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
┌────────▼────────┐  ┌──────▼──────┐  ┌────────▼────────┐
│   Spring Boot   │  │  Message    │  │   WebSocket     │
│   Main Service  │  │   Queue     │  │    Server       │
│                 │  │ (Kafka/     │  │                 │
│ - 예약 로직      │  │  RabbitMQ)  │  │ - 실시간 좌석    │
│ - 결제 연동      │  │             │  │   상태 브로드캐스트│
│ - 마이페이지     │  │ - 알림      │  │                 │
└────────┬────────┘  │ - 추천      │  └────────┬────────┘
         │           └──────┬──────┘           │
         │                  │                   │
┌────────▼──────────────────▼──────────────────▼────────┐
│                 Data Layer                              │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐      │
│  │  Redis     │  │ MariaDB    │  │ MariaDB    │      │
│  │  (분산락)   │  │ (예약/회원)│  │  (공연정보) │      │
│  └────────────┘  └────────────┘  └────────────┘      │
└────────────────────────────────────────────────────────┘
```

### 기술 스택

| 컴포넌트 | 기술 스택 |
|---------|----------|
| API 서버 | Spring Boot 3.x |
| WebSocket | Spring WebSocket |
| 메시지 큐 | Kafka / RabbitMQ |
| 분산 락/캐시 | Redis 7+ |
| 데이터베이스 | MariaDB |
| 프론트엔드 | React |

## 3. 데이터 모델

### 주요 테이블

```sql
-- 공연 정보
performances (id, title, venue_id, category, start_date, end_date, ...)

-- 공연 회차
performance_schedules (id, performance_id, schedule_date, total_seats, available_seats, ...)

-- 좌석 섹션
seat_sections (id, venue_id, name, floor, price_multiplier)

-- 개별 좌석
seats (id, schedule_id, section_id, row_name, seat_number, price, status, locked_at, locked_by)

-- 예약
reservations (id, user_id, schedule_id, reservation_code, total_amount, status, expires_at, ...)

-- 예약 좌석 (중간 테이블)
reservation_seats (id, reservation_id, seat_id, price)

-- 회원
users (id, email, password_hash, name, phone, status)
```

### Redis 데이터 구조

```redis
# 좌석 락 (10분 TTL)
seat:lock:{schedule_id}:{seat_id} = {user_id}

# 좌석 상태 캐시
seat:status:{schedule_id} = HASH { {seat_id}: "AVAILABLE|LOCKED|SOLD" }

# 공연별 잔여 좌석 수
schedule:available:{schedule_id} = 1523
```

## 4. 실시간 좌석 잠금 메커니즘

### 분산 락 흐름

```
Client → Spring Boot → Redis (분산 락 획득) → DB 상태 변경 → WebSocket 브로드캐스트
```

### 핵심 구현 요소

- `RedisLockManager`: Redis SET NX + PX로 분산 락 구현
- `SeatService`: 좌석 상태 관리, DB 연동
- `WebSocketPublisher`: 좌석 상태 변경 시 실시간 브로드캐스트
- `@Scheduled`: 만료된 락 정리 (30초마다)

## 5. 실시간 통신 (WebSocket)

### STOMP 엔드포인트

| 목적지 | 용도 |
|-------|------|
| `/topic/seats/{scheduleId}` | 좌석 상태 브로드캐스트 |
| `/topic/schedule/{scheduleId}` | 회차 정보 브로드캐스트 |
| `/user/queue/reservation` | 개별 예약 알림 |

### Redis Pub/Sub 연동

다중 서버 확장을 위해 Redis Pub/Sub으로 좌석 업데이트를 모든 서버 인스턴스에 전파합니다.

## 6. API 설계

### REST API 엔드포인트

```yaml
# 공연 관리
GET    /api/performances                # 공연 목록 조회
GET    /api/performances/{id}           # 공연 상세 조회
GET    /api/performances/{id}/schedules # 회차 목록 조회

# 좌석 관리
GET    /api/schedules/{scheduleId}/sections          # 섹션 목록 조회
GET    /api/schedules/{scheduleId}/sections/{sectionId}/seats  # 특정 섹션 좌석
GET    /api/schedules/{scheduleId}/seats             # 전체 좌석
POST   /api/seats/lock                  # 좌석 잠금
DELETE /api/seats/unlock                # 좌석 잠금 해제

# 예약 관리
POST   /api/reservations                # 예약 생성
GET    /api/reservations/{code}         # 예약 조회
PATCH  /api/reservations/{code}         # 예약 상태 변경
GET    /api/reservations/{code}/status  # 예약 상태 조회 (폴링용)

# 결제 콜백
POST   /api/payments/callback           # PG사 웹훅

# 회원 관리
POST   /api/auth/login                  # 로그인
POST   /api/auth/register               # 회원가입
GET    /api/users/me                    # 내 정보 조회
GET    /api/users/me/reservations       # 내 예약 내역 (페이지네이션)

# 마이페이지
GET    /api/users/me/favorites          # 관심 공연 목록
POST   /api/users/me/favorites          # 관심 공연 추가
DELETE /api/users/me/favorites/{id}     # 관심 공연 삭제
```

## 7. 에러 핸들링 및 장애 복구

### 주요 장애 시나리오 대응

| 시나리오 | 대응 방안 |
|---------|----------|
| Redis 다운 | DB 낙관적 락으로 폴백 |
| 결제 중단 | 만료된 예약 자동 정리 (1분마다) |
| WebSocket 끊김 | 재연결 시 최신 상태 전송 |
| 동시 수정 충돌 | 낙관적 락 예외 처리 |

### 글로벌 예외 핸들러

`@ControllerAdvice` 기반 통합 예외 처리를 구현합니다.

## 8. 보안

| 항목 | 구현 방안 |
|-----|----------|
| 인증 | JWT + Refresh Token |
| 결제 보안 | PG사 위탁 결제 |
| DDoS 방어 | rate limiting |
| 데이터 암호화 | HTTPS, DB 암호화 |

## 9. 다음 단계

이 설계 문서가 승인되면 다음 단계로 구현 계획을 작성합니다.
