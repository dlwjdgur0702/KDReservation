# 대규모 홀 실시간 예약 시스템 설계 v2

## 개요

대규모 공연장(스포츠 경기장, 콘서트 홀 등)을 위한 실시간 좌석 예약 시스템 설계 문서입니다.

**버전**: v2
**작성일**: 2026-02-24
**변경사항**: 브레인스토밍을 통한 요구사항 추가 및 개선 방향 반영

---

## 1. 핵심 요구사항

| 항목 | 내용 |
|-----|------|
| **타겟 도메인** | 대규모 홀 (스포츠 경기, 뮤지컬, 콘서트) |
| **타겟 사용자** | 일반 대중 (B2C 티켓팅) |
| **좌석 선택** | 개별 좌석 선택 방식 (직접 선택만) |
| **예약 방식** | 선착순 예약 (경쟁적 예약) |
| **대기열 시스템** | 없음 (선착순 진입) |
| **동시성 제어** | 선택 시 즉시 잠금 (비관적 락) |
| **결제 타이머** | 10분 내 결제 |
| **실시간 연동** | WebSocket/SSE |
| **예상 규모** | 대규모 (수십만 명 동시 접속) |

---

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
│       (Nginx/Load Balancer + Rate Limiting + Spring Cloud)      │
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
│ - 마이페이지     │  │ - 알림      │  │ - 인기 구역 정보 │
│ - 취소/환불      │  │ - 추천      │  │                 │
└────────┬────────┘  └──────┬──────┘  └────────┬────────┘
         │                  │                   │
┌────────▼──────────────────▼──────────────────▼────────┐
│                 Data Layer                              │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐      │
│  │  Redis     │  │ MariaDB    │  │ MariaDB    │      │
│  │  (분산락)   │  │ (예약/회원)│  │  (공연정보) │      │
│  │  (캐시)     │  │ (결제)     │  │            │      │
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
| 결제 | 카카오페이, 네이버페이, 토스 + KG이니시스/NHN KCP |
| 인증 | JWT + Refresh Token + 휴대폰 본인 확인 |

---

## 3. 데이터 모델

### 주요 테이블

```sql
-- 공연 정보
performances (id, title, venue_id, category, start_date, end_date, ...)

-- 공연 회차
performance_schedules (id, performance_id, schedule_date, total_seats, available_seats, ...)

-- 좌석 섹션
seat_sections (id, venue_id, name, floor, price_multiplier, popularity_score)

-- 개별 좌석
seats (id, schedule_id, section_id, row_name, seat_number, price, status, locked_at, locked_by)

-- 회원 (v2 추가: 휴대폰 인증)
users (id, email, password_hash, name, phone, phone_verified, status)

-- 예약
reservations (id, user_id, schedule_id, reservation_code, total_amount, status, expires_at, ...)

-- 예약 좌석 (중간 테이블)
reservation_seats (id, reservation_id, seat_id, price)

-- 결제 (v2 추가)
payments (id, reservation_id, provider, payment_key, amount, status, paid_at, ...)

-- 취소/환불 (v2 추가)
refunds (id, payment_id, refund_amount, refund_reason, status, processed_at, ...)

-- 환불 규정 (v2 추가)
refund_policies (id, performance_id, days_before_event, refund_rate, description)

-- 알림 발송 내역 (v2 추가)
notifications (id, user_id, reservation_id, type, status, sent_at, ...)

-- 결제 수단 (v2 추가)
payment_methods (id, provider, method_key, display_name, priority)
```

### Redis 데이터 구조

```redis
# 좌석 락 (10분 TTL)
seat:lock:{schedule_id}:{seat_id} = {user_id}

# 좌석 상태 캐시
seat:status:{schedule_id} = HASH { {seat_id}: "AVAILABLE|LOCKED|SOLD" }

# 공연별 잔여 좌석 수
schedule:available:{schedule_id} = 1523

# v2 추가: 인기 구역 점수 (실시간 업데이트)
section:popularity:{schedule_id}:{section_id} = 85

# v2 추가: 사용자별 예약 수량 제한 확인
user:reservation:count:{user_id}:{schedule_id} = 3
```

---

## 4. 실시간 좌석 잠금 메커니즘 (개선)

### 분산 락 흐름

```
Client → API Gateway (Rate Limiting) → Spring Boot → Redis (분산 락 획득) → DB 낙관적 락 → WebSocket 브로드캐스트
```

### v2 개선사항

**이중 장치: Redis 락 + DB 낙관적 락**

| 단계 | 설명 |
|-----|------|
| 1차 방어 | Redis SET NX + PX로 분산 락 획득 |
| 2차 방어 | DB UPDATE 시 version 컬럼으로 낙관적 락 검증 |
| 폴백 | Redis 다운 시 DB 낙관적 락만으로 동작 |
| 재시도 | 충돌 시 3회까지 재시도 |

### 핵심 구현 요소

- `RedisLockManager`: Redis SET NX + PX로 분산 락 구현
- `SeatService`: 좌석 상태 관리, DB 연동, 낙관적 락
- `WebSocketPublisher`: 좌석 상태 변경 시 실시간 브로드캐스트
- `RateLimitFilter`: API Gateway 단계에서 Rate Limiting
- `@Scheduled`: 만료된 락 정리 (30초마다)

---

## 5. 실시간 통신 (WebSocket)

### STOMP 엔드포인트

| 목적지 | 용도 |
|-------|------|
| `/topic/seats/{scheduleId}` | 좌석 상태 브로드캐스트 |
| `/topic/schedule/{scheduleId}` | 회차 정보 브로드캐스트 |
| `/user/queue/reservation` | 개별 예약 알림 |
| `/topic/sections/{scheduleId}/popularity` | v2 추가: 인기 구역 실시간 업데이트 |

### Redis Pub/Sub 연동

다중 서버 확장을 위해 Redis Pub/Sub으로 좌석 업데이트를 모든 서버 인스턴스에 전파합니다.

---

## 6. API 설계 (v2 추가)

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
GET    /api/schedules/{scheduleId}/sections/popularity # v2 추가: 인기 구역 조회
POST   /api/seats/lock                  # 좌석 잠금
DELETE /api/seats/unlock                # 좌석 잠금 해제

# 예약 관리
POST   /api/reservations                # 예약 생성
GET    /api/reservations/{code}         # 예약 조회
PATCH  /api/reservations/{code}         # 예약 상태 변경
GET    /api/reservations/{code}/status  # 예약 상태 조회 (폴링용)
POST   /api/reservations/{code}/cancel  # v2 추가: 예약 취소

# 결제 (v2 추가)
POST   /api/payments/prepare            # 결제 준비
POST   /api/payments/confirm            # 결제 확정
POST   /api/payments/callback           # PG사 웹훅
POST   /api/payments/{paymentId}/refund # 환불 요청

# 회원 관리
POST   /api/auth/login                  # 로그인
POST   /api/auth/register               # 회원가입
POST   /api/auth/phone/verify           # v2 추가: 휴대폰 본인 확인
POST   /api/auth/phone/confirm          # v2 추가: 인증번호 확인
GET    /api/users/me                    # 내 정보 조회
GET    /api/users/me/reservations       # 내 예약 내역 (페이지네이션)

# 마이페이지
GET    /api/users/me/favorites          # 관심 공연 목록
POST   /api/users/me/favorites          # 관심 공연 추가
DELETE /api/users/me/favorites/{id}     # 관심 공연 삭제

# 티켓 (v2 추가)
GET    /api/tickets/{reservationId}     # QR 티켓 조회
GET    /api/tickets/{reservationId}/qr  # QR 코드 이미지
```

---

## 7. 보안 및 방어 기제 (v2 강화)

### 인증/인가

| 항목 | 구현 방안 |
|-----|----------|
| 인증 | JWT + Refresh Token |
| 본인 확인 | 휴대폰 본인 확인 (간편 인증 API) |
| 세션 관리 | Redis에 Refresh Token 저장 |
| 토큰 만료 | Access Token 1시간, Refresh Token 2주 |

### 동시 접속 방어 (v2 추가)

| 방어 기제 | 구현 방안 |
|----------|----------|
| Rate Limiting | 사용자별 100req/min, IP별 1000req/min |
| 수량 제한 | 1인당 회차별 최대 4매 |
| 봇 탐지 | User-Agent 분석, 의심 패턴 탐지 |
| CAPTCHA | 선택적 도입 (봇 공격 시) |

### 결제 보안

| 항목 | 구현 방안 |
|-----|----------|
| 결제 위탁 | PG사 위탁 결제 |
| 위변조 방지 | 서명 검증 (HMAC) |
| 이중 결제 방지 | 멱등성 키 처리 |
| 결제 타이머 | 10분 내 미결제 시 자동 취소 |

---

## 8. 취소/환불 시스템 (v2 추가)

### 환불 규정 예시

| 취소 시점 | 환불 수수료 |
|----------|-------------|
| 공연 10일 전 | 0% |
| 공연 7일 전 | 10% |
| 공연 3일 전 | 30% |
| 공연 1일 전~당일 | 100% (환불 불가) |

### 환불 처리 흐름

```
사용자 취소 요청 → 환불 가능 여부 확인 → PG사 환불 요청 → 좌석 상태 복구 → 알림 발송
```

---

## 9. 알림 시스템 (v2 추가)

### 알림 종류

| 알림 타입 | 발송 시점 | 채널 |
|----------|----------|------|
| 예약 완료 | 예약 생성 즉시 | 이메일 + 푸시 |
| 결제 완료 | 결제 성공 시 | 이메일 + 푸시 |
| 취소 완료 | 취소 처리 완료 시 | 이메일 |
| 공연 당일 | 공연 당일 오전 9시 | 푸시 |
| 공연 시작 | 공연 시작 1시간 전 | 푸시 |

---

## 10. 티켓 발권 (v2 추가)

### QR 티켓

| 항목 | 내용 |
|-----|------|
| 포맷 | QR Code |
| 정보 | 예약 코드, 좌석 정보, 암호화 서명 |
| 검증 | 입장권 검증 단말기에서 QR 스캔 후 서버 검증 |
| 재발급 | 언제든지 가능 (기존 QR 무효화) |

---

## 11. 인기 구역 표시 (v2 추가)

### 인기도 산정

```java
// 인기도 = (최근 1시간 선택 수 + 가중치) / 섹션 총 좌석수 * 100
int popularityScore = calculatePopularityScore(sectionId, scheduleId);
```

### 시각적 표현

| 인기도 | 색상 |
|-------|------|
| 0~30 | 녹색 |
| 31~60 | 노란색 |
| 61~100 | 빨간색 |

---

## 12. 에러 핸들링 및 장애 복구 (개선)

### 주요 장애 시나리오 대응

| 시나리오 | 대응 방안 |
|---------|----------|
| Redis 다운 | DB 낙관적 락으로 폴백 + 재시도 로직 |
| PG사 장애 | 다중 PG사 연동으로 트래픽 분산 |
| 결제 중단 | 만료된 예약 자동 정리 (1분마다) |
| WebSocket 끊김 | 자동 재연결 + 최신 상태 전송 |
| 동시 수정 충돌 | 낙관적 락 예외 처리 + 3회 재시도 |
| 알림 발송 실패 | 재시도 큐에 담아 3회 재시도 |

### 글로벌 예외 핸들러

`@ControllerAdvice` 기반 통합 예외 처리를 구현합니다.

---

## 13. 다음 단계

이 설계 문서가 승인되면 구현 계획을 작성합니다.
