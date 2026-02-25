# Appendix (부록)

## 12.1 Glossary (용어 사전)

| 용어 | 영문 | 설명 |
|-----|------|------|
| 예약 코드 | reservation code | 사용자가 예약을 식별하기 위한 8자리 코드 |
| 예약 번호 | reservation id | 시스템 내부용 예약 식별자 |
| 회차 | schedule | 특정 날짜/시간의 공연 |
| 섹션 | section | 좌석 구역 (VIP, R, S석 등) |
| 잠금 | lock | 다른 사용자의 선택을 방지하기 위한 잠금 |
| 만료 | expiration | 결제 타이머 만료 |
| 환불 수수료 | refund fee | 취소 시 발생하는 수수료 |
| QR 티켓 | QR ticket | QR 코드 형태의 티켓 |
| 브로드캐스트 | broadcast | 다중 클라이언트에 메시지 전송 |
| 멱등성 | idempotency | 동일 요청이 여러 번 실행되어도 결과가 동일함 |
| 폴링 | polling | 주기적으로 서버에 상태 확인 |
| 웹훅 | webhook | 서버 간 비동기 이벤트 알림 |

## 12.2 Reference Documents

| 문서 | 경로 |
|-----|------|
| 시스템 설계 v2 | `docs/plans/2026-02-24-2-venue-reservation-system-design.md` |
| ERD | `erd/erd.mmd` |

## 12.3 Database Schema Reference

```sql
-- 공연 정보
performances (id, title, venue_id, category, start_date, end_date, ...)

-- 공연 회차
performance_schedules (id, performance_id, schedule_date, total_seats, available_seats, ...)

-- 좌석 섹션
seat_sections (id, venue_id, name, floor, price_multiplier, popularity_score)

-- 개별 좌석
seats (id, schedule_id, section_id, row_name, seat_number, price, status, locked_at, locked_by, version)

-- 회원
users (id, email, password_hash, name, phone, phone_verified, status, created_at, updated_at)

-- 예약
reservations (id, user_id, schedule_id, reservation_code, total_amount, status, expires_at, created_at, updated_at)

-- 예약 좌석 (중간 테이블)
reservation_seats (id, reservation_id, seat_id, price)

-- 결제
payments (id, reservation_id, provider, payment_key, amount, status, paid_at, ...)

-- 취소/환불
refunds (id, payment_id, refund_amount, refund_reason, status, processed_at, ...)

-- 환불 규정
refund_policies (id, performance_id, days_before_event, refund_rate, description)

-- 알림 발송 내역
notifications (id, user_id, reservation_id, type, channel, status, sent_at, ...)

-- 결제 수단
payment_methods (id, provider, method_key, display_name, priority)

-- 관심 공연
user_favorites (id, user_id, performance_id, created_at)

-- 리프레시 토큰
refresh_tokens (id, user_id, token, expires_at, revoked, created_at)
```

## 12.4 Reservation Code Format

예약 코드는 8자리 영숫자로 구성됩니다.

**제외 문자 (혼동 방지):**
- O (숫자 0과 혼동)
- I (숫자 1과 혼동)
- 0 (영어 O와 혼동)
- 1 (영어 I와 혼동)

**사용 가능 문자:**
- 영어: A-H, J-N, P-Z (22개)
- 숫자: 2-9 (8개)

**예시:** `A3B7C9D2`, `K5M8P2Q4`

## 12.5 Status Codes Reference

### Reservation Status

| 값 | 설명 |
|----|------|
| PENDING | 결제 대기 중 |
| PAID | 결제 완료 |
| CANCELLED | 사용자 취소 |
| EXPIRED | 결제 시간 만료 |

### Seat Status

| 값 | 설명 |
|----|------|
| AVAILABLE | 예약 가능 |
| LOCKED | 잠금됨 (다른 사용자 선택 중) |
| SOLD | 예약됨 (결제 완료) |

### Payment Status

| 값 | 설명 |
|----|------|
| PREPARING | 결제 준비 중 |
| PAID | 결제 완료 |
| REFUNDED | 환불 완료 |
| FAILED | 결제 실패 |
| CANCELLED | 결제 취소 |

### Refund Status

| 값 | 설명 |
|----|------|
| PENDING | 환불 대기 |
| PROCESSING | 환불 처리 중 |
| COMPLETED | 환불 완료 |
| FAILED | 환불 실패 |

### Notification Status

| 값 | 설명 |
|----|------|
| PENDING | 발송 대기 |
| SENDING | 발송 중 |
| SENT | 발송 완료 |
| FAILED | 발송 실패 |

## 12.6 Redis Key Patterns

```redis
# 좌석 락 (10분 TTL)
seat:lock:{schedule_id}:{seat_id}

# 좌석 상태 캐시
seat:status:{schedule_id}

# 공연별 잔여 좌석 수
schedule:available:{schedule_id}

# 인기 구역 점수
section:popularity:{schedule_id}:{section_id}

# 사용자별 예약 수량 제한 확인
user:reservation:count:{user_id}:{schedule_id}

# Refresh Token
refresh_token:{token}

# 인증번호 (5분 TTL)
auth:phone:{phone}:{session_id}

# 인증번호 재시도 횟수
auth:phone:retry:{phone}
```

## 12.7 Performance Categories

| 코드 | 설명 |
|-----|------|
| MUSICAL | 뮤지컬 |
| CONCERT | 콘서트 |
| SPORTS | 스포츠 |
| CLASSIC | 클래식 |
| THEATER | 연극 |
| ETC | 기타 |

## 12.8 Payment Providers

| 코드 | 명칭 | 결제 수단 |
|-----|------|----------|
| KAKAOPAY | 카카오페이 | 카카오페이, 간편결제 |
| NAVERPAY | 네이버페이 | 네이버페이, 간편결제 |
| TOSS | 토스 | 토스 간편결제 |
| INICIS | KG이니시스 | 신용카드, 계좌이체 |
| KCP | NHN KCP | 신용카드, 가상계좌 |

## 12.9 Notification Types

| 코드 | 설명 | 채널 |
|-----|------|------|
| RESERVATION_CREATED | 예약 완료 | 이메일, 푸시 |
| PAYMENT_SUCCESS | 결제 완료 | 이메일, 푸시 |
| PAYMENT_FAILED | 결제 실패 | 푸시 |
| CANCELLED | 취소 완료 | 이메일 |
| REFUNDED | 환불 완료 | 이메일, 푸시 |
| PERFORMANCE_DAY | 공연 당일 | 푸시 |
| PERFORMANCE_REMINDER | 공연 시작 알림 | 푸시 |

## 12.10 Document Revision History

| 버전 | 날짜 | 변경사항 |
|-----|------|----------|
| 1.0 | 2026-02-24 | 초기 작성 |
