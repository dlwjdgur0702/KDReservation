# Reservation Domain (예약 도메인)

## Overview

예약 도메인은 예약 생성, 조회, 취소를 담당합니다. 좌석 도메인과 결제 도메인을 연결하는 중간 계층입니다.

## Function List

| Function ID | Name | Description |
|-------------|------|-------------|
| R-01 | 예약 생성 | 잠금된 좌석으로正式 예약 생성 |
| R-02 | 예약 조회 | 예약 코드로 예약 정보 조회 |
| R-03 | 예약 상태 조회 | 예약 상태 변경 조회 (폴링용) |
| R-04 | 예약 취소 | 사용자 요청에 의한 예약 취소 |
| R-05 | 예약 자동 취소 | 결제 타이머 만료에 의한 자동 취소 |
| R-06 | 수량 제한 확인 | 회차별 예약 수량 제한 확인 |

## Detailed Functions

### R-01 예약 생성 (Create Reservation)

| 항목 | 내용 |
|-----|------|
| **목적** | 잠금된 좌석을正式 예약으로 생성하고 결제 준비 |
| **사전 조건** | 로그인 상태, 좌석 잠금 완료 |
| **정상 흐름** | 1. 사용자가 예약 생성 요청<br>2. 시스템이 잠금 소유자 확인<br>3. 시스템이 회차별 예약 수량 제한 확인<br>4. 시스템이 고유 예약 코드 생성 (8자리 영숫자)<br>5. 시스템이 예약 레코드 생성<br>6. 시스템이 예약-좌석 중간 테이블 생성<br>7. 시스템이 결제 만료 시간 설정 (현재 + 10분)<br>8. 시스템이 예약 정보 반환 |
| **예외 흐름** | 2-a. 잠금 소유자 불일치: "좌석 잠금이 만료되었습니다. 다시 선택해주세요" 반환<br>3-a. 수량 초과: "1인당 최대 4매까지 예약 가능합니다" 반환<br>4-a. 예약 코드 중복 (재시도): 재시도 |
| **사후 조건** | 예약이 PENDING 상태로 생성됨 |
| **API** | `POST /api/reservations` |

**Request:**
```json
{
  "scheduleId": 123,
  "seatIds": [1001, 1002, 1003]
}
```

**Response:**
```json
{
  "reservationId": 567890,
  "reservationCode": "A3B7C9D2",
  "scheduleId": 123,
  "seats": [
    {"seatId": 1001, "sectionName": "VIP석", "rowName": "A", "seatNumber": 1, "price": 80000},
    {"seatId": 1002, "sectionName": "VIP석", "rowName": "A", "seatNumber": 2, "price": 80000},
    {"seatId": 1003, "sectionName": "VIP석", "rowName": "A", "seatNumber": 3, "price": 80000}
  ],
  "totalAmount": 240000,
  "status": "PENDING",
  "expiresAt": "2026-02-24T15:40:00"
}
```

### R-02 예약 조회 (Get Reservation)

| 항목 | 내용 |
|-----|------|
| **목적** | 예약 코드로 예약 정보 조회 |
| **사전 조건** | - |
| **정상 흐름** | 1. 사용자가 예약 코드로 조회 요청<br>2. 시스템이 예약 조회<br>3. 시스템이 예약 정보와 좌석 정보 반환 |
| **예외 흐름** | 2-a. 존재하지 않는 예약: "존재하지 않는 예약입니다" 반환 |
| **사후 조건** | - |
| **API** | `GET /api/reservations/{code}` |
| **인증** | 본인 예약만 조회 가능 (소유자 확인) |

### R-03 예약 상태 조회 (Polling Status)

| 항목 | 내용 |
|-----|------|
| **목적** | 결제 완료 여부 등 상태 변경을 폴링으로 확인 |
| **사전 조건** | - |
| **정상 흐름** | 1. 클라이언트가 주기적으로 상태 조회 요청<br>2. 시스템이 현재 상태만 반환 (가벼운 응답) |
| **예외 흐름** | - |
| **사후 조건** | - |
| **API** | `GET /api/reservations/{code}/status` |

**Response:**
```json
{
  "reservationCode": "A3B7C9D2",
  "status": "PAID",
  "paidAt": "2026-02-24T15:35:23"
}
```

**Status Enum:**
| Value | Description |
|-------|-------------|
| PENDING | 결제 대기 중 |
| PAID | 결제 완료 |
| CANCELLED | 취소됨 |
| EXPIRED | 결제 시간 만료 |

### R-04 예약 취소 (Cancel Reservation)

| 항목 | 내용 |
|-----|------|
| **목적** | 사용자 요청에 의한 예약 취소 |
| **사전 조건** | 로그인 상태, PENDING 상태의 예약 |
| **정상 흐름** | 1. 사용자가 예약 취소 요청<br>2. 시스템이 예약 소유자 확인<br>3. 시스템이 예약 상태가 PENDING인지 확인<br>4. 시스템이 예약 상태를 CANCELLED로 변경<br>5. 시스템이 연관 좌석의 잠금 해제<br>6. 시스템이 좌석 상태를 AVAILABLE로 복구<br>7. 시스템이 WebSocket으로 상태 변경 브로드캐스트<br>8. 시스템이 취소 알림 발송 예약 |
| **예외 흐름** | 2-a. 소유자 불일치: "취소할 권한이 없습니다" 반환<br>3-a. 이미 결제됨: "이미 결제된 예약입니다. 취소/환불을 이용해주세요" 반환<br>3-b. 이미 취소됨: "이미 취소된 예약입니다" 반환 |
| **사후 조건** | 예약이 CANCELLED 상태로 변경되고 좌석이 해제됨 |
| **API** | `POST /api/reservations/{code}/cancel` |

### R-05 예약 자동 취소 (Auto Cancel) - Background Job

| 항목 | 내용 |
|-----|------|
| **목적** | 결제 타이머 만료에 의한 자동 취소 |
| **사전 조건** | - |
| **정상 흐름** | 1. 스케줄러가 1분마다 실행<br>2. 시스템이 expires_at < 현재시간 AND status = PENDING인 예약 찾기<br>3. 시스템이 해당 예약을 EXPIRED로 변경<br>4. 시스템이 연관 좌석 해제<br>5. 시스템이 WebSocket으로 상태 변경 브로드캐스트 |
| **예외 흐름** | - |
| **사후 조건** | 만료된 예약이 정리됨 |
| **구현** | `@Scheduled(fixedRate = 60000)` |

## Data Model

```sql
reservations (id, user_id, schedule_id, reservation_code, total_amount, status, expires_at, created_at, updated_at)
reservation_seats (id, reservation_id, seat_id, price)
```

## Business Rules

| Rule ID | Rule | Description |
|---------|------|-------------|
| BR-R-01 | 예약 코드 형식 | 8자리 영숫자 (A-Z, 0-9, 제외문자: O, I, 0, 1) |
| BR-R-02 | 결제 타이머 | 10분 |
| BR-R-03 | 1인당 예약 수량 제한 | 회차별 최대 4매 |
| BR-R-04 | 자동 취소 스케줄 | 1분마다 실행 |
| BR-R-05 | 취소 가능 상태 | PENDING 상태만 취소 가능 (PAID는 환불 프로세스) |
