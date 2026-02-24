# Notification Domain (알림 도메인)

## Overview

알림 도메인은 각종 이벤트 기반 알림 발송을 담당합니다. 이메일과 푸시 알림을 지원합니다.

## Function List

| Function ID | Name | Description |
|-------------|------|-------------|
| N-01 | 예약 완료 알림 | 예약 생성 즉시 발송 |
| N-02 | 결제 완료 알림 | 결제 성공 시 발송 |
| N-03 | 결제 실패 알림 | 결제 실패 시 발송 |
| N-04 | 취소 완료 알림 | 예약/결제 취소 완료 시 발송 |
| N-05 | 환불 완료 알림 | 환불 처리 완료 시 발송 |
| N-06 | 공연 당일 알림 | 공연 당일 오전 9시에 발송 |
| N-07 | 공연 시작 알림 | 공연 시작 1시간 전에 발송 |
| N-08 | 알림 발송 재시도 | 실패 시 재시도 큐에 담기 |
| N-09 | 알림 발송 내역 조회 | 사용자별 알림 발송 내역 조회 |

## Notification Specifications

### N-01 예약 완료 알림 (Reservation Created)

| 항목 | 내용 |
|-----|------|
| **발송 시점** | 예약 생성 즉시 |
| **채널** | 이메일 + 푸시 (선택) |
| **수신자** | 예약자 |
| **우선순위** | 높음 |

**Email Template:**
```
제목: [티켓예매] 예약이 완료되었습니다.

안녕하세요, {userName}님.

⟨공연명⟩ 예약이 완료되었습니다.

▶ 예약 코드: {reservationCode}
▶ 공연: {performanceTitle}
▶ 일시: {scheduleDate}
▶ 좌석: {sectionName} {rowName}열 {seatNumber}석
▶ 총 금액: {totalAmount}원

결제는 10분 내에 완료해주세요.
시간이 지나면 예약이 자동 취소됩니다.

[결제하기] {paymentUrl}
```

**Push Notification:**
```
[티켓예매] ⟨공연명⟩ 예약이 완료되었습니다. 10분 내 결제해주세요.
```

### N-02 결제 완료 알림 (Payment Success)

| 항목 | 내용 |
|-----|------|
| **발송 시점** | 결제 성공 시 |
| **채널** | 이메일 + 푸시 |
| **수신자** | 결제자 |
| **우선순위** | 높음 |

**Email Template:**
```
제목: [티켓예매] 결제가 완료되었습니다.

안녕하세요, {userName}님.

결제가 완료되었습니다.

▶ 예약 코드: {reservationCode}
▶ 공연: {performanceTitle}
▶ 일시: {scheduleDate}
▶ 좌석: {seats}
▶ 결제 금액: {amount}원

티켓은 마이페이지에서 확인하실 수 있습니다.

[티켓 확인] {ticketUrl}
[영수증] {receiptUrl}
```

**Push Notification:**
```
[티켓예매] 결제이 완료되었습니다. 티켓을 확인해주세요.
```

### N-05 환불 완료 알림 (Refund Completed)

| 항목 | 내용 |
|-----|------|
| **발송 시점** | 환불 처리 완료 시 |
| **채널** | 이메일 + 푸시 |
| **수신자** | 환불 신청자 |
| **우선순위** | 높음 |

**Email Template:**
```
제목: [티켓예매] 환불이 완료되었습니다.

안녕하세요, {userName}님.

환불이 완료되었습니다.

▶ 예약 코드: {reservationCode}
▶ 공연: {performanceTitle}
▶ 환불 금액: {refundAmount}원
▶ 환불 수수료: {fee}원
▶ 환불 완료 일시: {processedAt}

환불금은 결제 수단에 따라 3~5영업일 내에 입금됩니다.
```

**Push Notification:**
```
[티켓예매] 환불이 완료되었습니다. ({refundAmount}원)
```

### N-06 공연 당일 알림 (Performance Day)

| 항목 | 내용 |
|-----|------|
| **발송 시점** | 공연 당일 오전 9시 |
| **채널** | 푸시 |
| **수신자** | 예약자 |
| **우선순위** | 보통 |

**Push Notification:**
```
[티켓예매] 오늘은 ⟨공연명⟩ 공연 일입니다. 즐거운 관람 되세요!
```

### N-07 공연 시작 알림 (Performance Start)

| 항목 | 내용 |
|-----|------|
| **발송 시점** | 공연 시작 1시간 전 |
| **채널** | 푸시 |
| **수신자** | 예약자 |
| **우선순위** | 보통 |

**Push Notification:**
```
[티켓예매] ⟨공연명⟩ 공연이 1시간 뒤에 시작합니다. 현장에서 QR 티켓을 준비해주세요.
```

## Notification Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          알림 발송 흐름                                  │
└─────────────────────────────────────────────────────────────────────────┘

이벤트 발생
    │
    ▼
Message Queue (Kafka/RabbitMQ)
    │
    ▼
┌───────────────┐
│ Notification  │
│   Service     │
└───────┬───────┘
        │
        ▼
   ┌─────────────────────────┐
   │                         │
   ▼                         ▼
┌─────────┐           ┌─────────────┐
│ 이메일   │           │  푸시 알림   │
│ Sender  │           │   Sender    │
└────┬────┘           └──────┬──────┘
     │                       │
     ▼                       ▼
  SMTP API               FCM/APNs
     │                       │
     ▼                       ▼
┌─────────────────────────────────┐
│        실패 시 재시도 큐          │
│     (3회까지 재시도)             │
└─────────────────────────────────┘
```

## Retry Mechanism (N-08)

| 항목 | 내용 |
|-----|------|
| **목적** | 일시적 실패에 대한 재시도 처리 |
| **재시도 조건** | 네트워크 오류, 일시적 서비스 불가 |
| **재시도 횟수** | 3회 |
| **재시도 간격** | 1분, 5분, 30분 (지수 백오프) |
| **최종 실패 처리** | 실패 로그 기록, 관리자 알림 |

## Scheduling

| 스케줄 | 실행 시간 | 대상 알림 | 구현 |
|--------|----------|----------|------|
| 매일 오전 9시 | 09:00 | 공연 당일 알림 (N-06) | `@Scheduled(cron = "0 0 9 * * ?")` |
| 매시간 | 매시 00분 | 공연 시작 1시간 전 알림 (N-07) | `@Scheduled(cron = "0 0 * * * ?")` |

## Data Model

```sql
notifications (id, user_id, reservation_id, type, channel, status, sent_at, created_at)
```

**Type Enum:**
| Value | Description |
|-------|-------------|
| RESERVATION_CREATED | 예약 완료 |
| PAYMENT_SUCCESS | 결제 완료 |
| PAYMENT_FAILED | 결제 실패 |
| CANCELLED | 취소 완료 |
| REFUNDED | 환불 완료 |
| PERFORMANCE_DAY | 공연 당일 |
| PERFORMANCE_REMINDER | 공연 시작 알림 |

**Channel Enum:**
| Value | Description |
|-------|-------------|
| EMAIL | 이메일 |
| PUSH | 푸시 알림 |

**Status Enum:**
| Value | Description |
|-------|-------------|
| PENDING | 발송 대기 |
| SENDING | 발송 중 |
| SENT | 발송 완료 |
| FAILED | 발송 실패 |

## Business Rules

| Rule ID | Rule | Description |
|---------|------|-------------|
| BR-N-01 | 재시도 횟수 | 3회 |
| BR-N-02 | 이메일 발송 필수 | 예약 완료, 결제 완료, 취소 완료, 환불 완료 |
| BR-N-03 | 푸시 발송 필수 | 예약 완료, 결제 완료, 결제 실패, 환불 완료 |
| BR-N-04 | 스케줄 알림 | 공연 당일, 공연 시작 1시간 전 |
