# Payment Domain (결제 도메인)

## Overview

결제 도메인은 결제 준비, 확정, 콜백 처리, 환불을 담당합니다. PG사와 연동합니다.

## Function List

| Function ID | Name | Description |
|-------------|------|-------------|
| PAY-01 | 결제 준비 | PG사로 결제 준비 요청 |
| PAY-02 | 결제 수단 조회 | 사용 가능한 결제 수단 목록 |
| PAY-03 | 결제 확정 | 사용자 결제 승인 후 결제 확정 |
| PAY-04 | 결제 콜백 | PG사 웹훅 콜백 처리 |
| PAY-05 | 결제 상태 조회 | 결제 상태 확인 |
| PAY-06 | 환불 요청 | 사용자 환불 요청 |
| PAY-07 | 환불 가능 여부 확인 | 환불 규정에 따른 환불 가능 여부 확인 |
| PAY-08 | 환불 처리 | PG사로 환불 요청 및 처리 |

## Payment Providers

| PG사 | 결제 수단 | 우선순위 |
|-----|----------|----------|
| 카카오페이 | 카카오페이, 간편결제 | 1 |
| 네이버페이 | 네이버페이, 간편결제 | 2 |
| 토스 | 토스 간편결제 | 3 |
| KG이니시스 | 신용카드, 계좌이체 | 4 |
| NHN KCP | 신용카드, 가상계좌 | 5 |

## Detailed Functions

### PAY-01 결제 준비 (Prepare Payment)

| 항목 | 내용 |
|-----|------|
| **목적** | PG사로 결제 준비 요청하고 결제 URL 반환 |
| **사전 조건** | 로그인 상태, PENDING 상태의 예약 |
| **정상 흐름** | 1. 사용자가 예약 코드로 결제 준비 요청<br>2. 시스템이 예약 존재 및 상태 확인<br>3. 시스템이 결제 수단 확인<br>4. 시스템이 PG사로 결제 준비 요청<br>5. PG사가 결제 URL, 결제 키 반환<br>6. 시스템이 결제 정보 저장 (status: PREPARING)<br>7. 시스템이 결제 URL 반환 |
| **예외 흐름** | 2-a. 존재하지 않는 예약: "존재하지 않는 예약입니다" 반환<br>2-b. 이미 결제됨: "이미 결제된 예약입니다" 반환<br>2-c. 예약 만료: "예약 시간이 만료되었습니다. 다시 예약해주세요" 반환<br>4-a. PG사 오류: "결제 준비에 실패했습니다. 잠시 후 다시 시도해주세요" 반환 |
| **사후 조건** | 결제 정보가 PREPARING 상태로 저장됨 |
| **API** | `POST /api/payments/prepare` |

**Request:**
```json
{
  "reservationCode": "A3B7C9D2",
  "provider": "KAKAOPAY",
  "method": "KAKAO_PAY"
}
```

**Response:**
```json
{
  "paymentId": "pay_1234567890",
  "paymentKey": "pg_key_abc123",
  "redirectUrl": "https://api.kakaopay.com/online/...",
  "expiresAt": "2026-02-24T15:40:00",
  "amount": 240000
}
```

### PAY-03 결제 확정 (Confirm Payment)

| 항목 | 내용 |
|-----|------|
| **목적** | 사용자가 PG사에서 결제 승인 후 서버에서 최종 확정 |
| **사전 조건** | 결제 준비 완료 |
| **정상 흐름** | 1. 사용자가 PG사에서 결제 승인 완료<br>2. PG사가 서버로 콜백 (PAY-04)<br>3. 사용자가 클라이언트에서 결제 확정 요청<br>4. 시스템이 PG사로 결제 승인 요청<br>5. PG사가 결제 승인 확인<br>6. 시스템이 payments 테이블 상태를 PAID로 업데이트<br>7. 시스템이 reservations 테이블 상태를 PAID로 업데이트<br>8. 시스템이 좌석 상태를 SOLD로 변경<br>9. 시스템이 WebSocket으로 상태 변경 브로드캐스트<br>10. 시스템이 결제 완료 알림 발송 예약 |
| **예외 흐름** | 4-a. 결제 승인 실패: "결제 승인에 실패했습니다. 다시 시도해주세요" 반환<br>4-b. 위변조 의심: "결제 정보가 일치하지 않습니다" 반환<br>4-c. 이미 승인됨 (멱등성): 기존 결제 정보 반환 |
| **사후 조건** | 결제가 PAID 상태로 완료되고 예약이 확정됨 |
| **API** | `POST /api/payments/confirm` |

**Request:**
```json
{
  "paymentKey": "pg_key_abc123",
  "paymentId": "pay_1234567890",
  "amount": 240000
}
```

**Response:**
```json
{
  "paymentId": "pay_1234567890",
  "reservationCode": "A3B7C9D2",
  "status": "PAID",
  "paidAt": "2026-02-24T15:35:23",
  "amount": 240000,
  "provider": "KAKAOPAY",
  "receiptUrl": "https://api.kakaopay.com/receipt/..."
}
```

### PAY-04 결제 콜백 (Payment Callback) - Webhook

| 항목 | 내용 |
|-----|------|
| **목적** | PG사 웹훅으로 결제 결과 수신 |
| **사전 조건** | - |
| **정상 흐름** | 1. PG사가 결제 결과 웹훅 전송<br>2. 시스템이 서명 검증 (HMAC)<br>3. 시스템이 결제 정보 조회<br>4. 시스템이 결제 상태 업데이트<br>5. 시스템이 예약 상태 업데이트<br>6. 시스템이 200 OK 반환 |
| **예외 흐름** | 2-a. 서명 불일치: 401 Unauthorized 반환 (보안 로그 기록)<br>3-a. 결제 정보 없음: 404 Not Found 반환<br>4-a. 이미 처리됨: 200 OK 반환 (멱등성) |
| **사후 조건** | 결제 상태가 동기화됨 |
| **API** | `POST /api/payments/callback` |

### PAY-06 환불 요청 (Refund Request)

| 항목 | 내용 |
|-----|------|
| **목적** | 사용자 환불 요청 처리 |
| **사전 조건** | 로그인 상태, PAID 상태의 예약/결제 |
| **정상 흐름** | 1. 사용자가 결제 ID로 환불 요청<br>2. 시스템이 결제 소유자 확인<br>3. 시스템이 결제 상태가 PAID인지 확인<br>4. 시스템이 환불 가능 여부 확인 (PAY-07)<br>5. 시스템이 환불 규정에 따른 수수료 계산<br>6. 시스템이 사용자에게 환불 정보 확인 요청 |
| **예외 흐름** | 2-a. 소유자 불일치: "환불할 권한이 없습니다" 반환<br>3-a. 결제되지 않음: "결제되지 않은 예약입니다" 반환<br>4-a. 환불 불가: "환불이 불가한 시점입니다. (사유: {reason})" 반환 |
| **사후 조건** | 환불 처리 대기 상태 |
| **API** | `POST /api/payments/{paymentId}/refund` |

### PAY-08 환불 처리 (Process Refund)

| 항목 | 내용 |
|-----|------|
| **목적** | PG사로 환불 요청 및 처리 |
| **사전 조건** | 환불 가능 확인 완료, 사용자 확인 완료 |
| **정상 흐름** | 1. 사용자가 환불 확정 요청<br>2. 시스템이 PG사로 환불 요청<br>3. PG사가 환불 승인<br>4. 시스템이 refunds 테이블에 환불 정보 생성<br>5. 시스템이 payments 테이블 상태를 REFUNDED로 변경<br>6. 시스템이 reservations 테이블 상태를 CANCELLED로 변경<br>7. 시스템이 좌석 상태를 AVAILABLE로 복구<br>8. 시스템이 WebSocket으로 상태 변경 브로드캐스트<br>9. 시스템이 환불 완료 알림 발송 예약 |
| **예외 흐름** | 2-a. PG사 환불 실패: "환불에 실패했습니다. 잠시 후 다시 시도해주세요" 반환<br>2-b. 이미 환불됨: "이미 환불된 결제입니다" 반환 |
| **사후 조건** | 환불이 완료되고 좌석이 해제됨 |
| **API** | `POST /api/payments/{paymentId}/refund/confirm` |

## Refund Policy Example

| 취소 시점 | 환불 수수료 | 환불액 (24만원 기준) |
|----------|-------------|-------------------|
| 공연 10일 전 | 0% | 240,000원 |
| 공연 7일 전 | 10% | 216,000원 |
| 공연 3일 전 | 30% | 168,000원 |
| 공연 1일 전~당일 | 100% | 0원 (환불 불가) |

## Security Mechanisms

| 항목 | 구현 방안 |
|-----|----------|
| 위변조 방지 | HMAC 서명 검증 (웹훅) |
| 이중 결제 방지 | 멱등성 키 처리 (paymentKey + paymentId) |
| 금액 위변조 방지 | 결제 금액 검증 (준비 시점과 확정 시점 비교) |
| 타이머 | 결제 준비 후 10분 내 미결제 시 자동 취소 |

## Data Model

```sql
payments (id, reservation_id, provider, payment_key, amount, status, paid_at, created_at, updated_at)
payment_methods (id, provider, method_key, display_name, priority)
refunds (id, payment_id, refund_amount, refund_reason, status, processed_at, created_at, updated_at)
```

**Payments Status Enum:**
| Value | Description |
|-------|-------------|
| PREPARING | 결제 준비 중 |
| PAID | 결제 완료 |
| REFUNDED | 환불 완료 |
| FAILED | 결제 실패 |
| CANCELLED | 결제 취소 |

**Refunds Status Enum:**
| Value | Description |
|-------|-------------|
| PENDING | 환불 대기 |
| PROCESSING | 환불 처리 중 |
| COMPLETED | 환불 완료 |
| FAILED | 환불 실패 |

## Business Rules

| Rule ID | Rule | Description |
|---------|------|-------------|
| BR-PAY-01 | 결제 타이머 | 10분 |
| BR-PAY-02 | 이중 결제 방지 | paymentKey + paymentId 조합으로 중복 체크 |
| BR-PAY-03 | 금액 검증 | 결제 준비 금액과 확정 금액 일치 확인 |
| BR-PAY-04 | 환불 가능 기간 | 공연 일정 기준 최소 1일 전까지 (규정에 따름) |
| BR-PAY-05 | 서명 검증 | HMAC SHA-256으로 웹훅 서명 검증 |
