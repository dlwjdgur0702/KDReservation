# Ticket Domain (티켓 도메인)

## Overview

티켓 도메인은 QR 티켓 발권, 검증, 재발급을 담당합니다. 공연 당일 입장 시 사용됩니다.

## Function List

| Function ID | Name | Description |
|-------------|------|-------------|
| T-01 | 티켓 조회 | 예약 기반 티켓 정보 조회 |
| T-02 | QR 티켓 발급 | QR 코드 형태의 티켓 발급 |
| T-03 | QR 티켓 이미지 생성 | QR 코드 이미지 생성 |
| T-04 | 티켓 검증 | 입장 시 QR 코드 스캔 후 검증 |
| T-05 | 티켓 재발급 | 기존 티켓 무효화 후 재발급 |
| T-06 | 입장 완료 처리 | 입장 완료 상태 변경 |

## Detailed Functions

### T-01 티켓 조회 (Get Ticket)

| 항목 | 내용 |
|-----|------|
| **목적** | 예약 ID로 티켓 정보 조회 |
| **사전 조건** | 로그인 상태, PAID 상태의 예약 |
| **정상 흐름** | 1. 사용자가 예약 ID로 티켓 조회 요청<br>2. 시스템이 예약 존재 및 상태 확인<br>3. 시스템이 예약 상세 정보와 연관 좌석 정보 조회<br>4. 시스템이 티켓 정보 반환 |
| **예외 흐름** | 2-a. 존재하지 않는 예약: "존재하지 않는 예약입니다" 반환<br>2-b. 결제되지 않음: "결제되지 않은 예약입니다" 반환<br>3-a. 소유자 불일치: "티켓을 조회할 권한이 없습니다" 반환 |
| **사후 조건** | - |
| **API** | `GET /api/tickets/{reservationId}` |

**Response:**
```json
{
  "reservationId": 567890,
  "reservationCode": "A3B7C9D2",
  "performance": {
    "title": "뮤지컬 ⟨영웅⟩",
    "venue": "예술의전당 오페라극장",
    "scheduleDate": "2026-04-15T19:00:00"
  },
  "seats": [
    {"sectionName": "VIP석", "rowName": "A", "seatNumber": 1, "price": 80000},
    {"sectionName": "VIP석", "rowName": "A", "seatNumber": 2, "price": 80000},
    {"sectionName": "VIP석", "rowName": "A", "seatNumber": 3, "price": 80000}
  ],
  "totalAmount": 240000,
  "qrUrl": "/api/tickets/567890/qr",
  "issuedAt": "2026-02-24T15:35:30"
}
```

### T-02 QR 티켓 발급 (Issue QR Ticket)

| 항목 | 내용 |
|-----|------|
| **목적** | QR 코드 형태의 티켓 발급 |
| **사전 조건** | 로그인 상태, PAID 상태의 예약 |
| **정상 흐름** | 1. 사용자가 예약 ID로 QR 티켓 발급 요청<br>2. 시스템이 예약 존재 및 상태 확인<br>3. 시스템이 QR 페이로드 생성 (예약 정보 + 암호화 서명)<br>4. 시스템이 QR 코드 생성<br>5. 시스템이 QR 코드 이미지 반환 |
| **예외 흐름** | 2-a. 존재하지 않는 예약: "존재하지 않는 예약입니다" 반환<br>2-b. 결제되지 않음: "결제되지 않은 예약입니다" 반환 |
| **사후 조건** | QR 티켓이 발급됨 |
| **API** | `GET /api/tickets/{reservationId}/qr` |

**QR Payload Structure (Encrypted):**
```json
{
  "reservationId": 567890,
  "reservationCode": "A3B7C9D2",
  "scheduleId": 123,
  "seatIds": [1001, 1002, 1003],
  "issuedAt": "2026-02-24T15:35:30",
  "signature": "hmac_signature_here"
}
```

**Encryption:**
- AES-256-GCM으로 QR 페이로드 암호화
- HMAC-SHA256으로 서명 (위변조 방지)

### T-03 QR 티켓 이미지 생성 (Generate QR Image)

| 항목 | 내용 |
|-----|------|
| **목적** | QR 코드 이미지 생성 (PNG) |
| **사전 조건** | QR 페이로드 생성 완료 |
| **정상 흐름** | 1. 시스템이 QR 코드 라이브러리 사용하여 이미지 생성<br>2. 시스템이 이미지를 PNG 형식으로 반환 |
| **예외 흐름** | - |
| **사후 조건** | - |
| **구현** | ZXing 또는 qrcode.js 라이브러리 사용 |

**Image Specs:**
| 항목 | 값 |
|-----|-----|
| 형식 | PNG |
| 크기 | 400x400 픽셀 |
| 오류 정정 레벨 | H (약 30% 복원 가능) |

### T-04 티켓 검증 (Verify Ticket) - Entry Manager

| 항목 | 내용 |
|-----|------|
| **목적** | 입장 시 QR 코드 스캔 후 티켓 유효성 검증 |
| **사전 조건** | 입장 관리자 권한 |
| **정상 흐름** | 1. 입장 관리자가 QR 코드 스캔<br>2. 시스템이 QR 페이로드 복호화<br>3. 시스템이 서명 검증<br>4. 시스템이 예약 상태 확인 (PAID, 입장 전)<br>5. 시스템이 공연 일시 확인 (당일 only)<br>6. 시스템이 티켓 상세 정보 반환 |
| **예외 흐름** | 2-a. 복호화 실패: "유효하지 않은 티켓입니다" 반환<br>3-a. 서명 불일치: "위변조된 티켓입니다" 반환<br>4-a. 이미 입장: "이미 입장한 티켓입니다" 반환<br>4-b. 취소됨: "취소된 예약의 티켓입니다" 반환<br>4-c. 환불됨: "환불된 예약의 티켓입니다" 반환<br>5-a. 공연 일시 아님: "공연 당일 티켓만 입장 가능합니다" 반환 |
| **사후 조건** | - |
| **API** | `POST /api/tickets/verify` |

**Request:**
```json
{
  "qrData": "encrypted_qr_payload_here"
}
```

**Response (Success):**
```json
{
  "valid": true,
  "reservation": {
    "reservationCode": "A3B7C9D2",
    "performanceTitle": "뮤지컬 ⟨영웅⟩",
    "scheduleDate": "2026-04-15T19:00:00",
    "seats": [
      {"sectionName": "VIP석", "rowName": "A", "seatNumber": 1},
      {"sectionName": "VIP석", "rowName": "A", "seatNumber": 2},
      {"sectionName": "VIP석", "rowName": "A", "seatNumber": 3}
    ]
  },
  "enteredAt": null
}
```

### T-05 티켓 재발급 (Reissue Ticket)

| 항목 | 내용 |
|-----|------|
| **목적** | 기존 티켓 무효화 후 재발급 (분실/훼손 대응) |
| **사전 조건** | 로그인 상태, PAID 상태의 예약 |
| **정상 흐름** | 1. 사용자가 예약 ID로 재발급 요청<br>2. 시스템이 예약 존재 및 상태 확인<br>3. 시스템이 기존 QR 페이로드 무효화 (revoked 키 추가)<br>4. 시스템이 새 QR 페이로드 생성<br>5. 시스템이 새 QR 코드 생성<br>6. 시스템이 재발급 이력 저장 |
| **예외 흐름** | 2-a. 존재하지 않는 예약: "존재하지 않는 예약입니다" 반환 |
| **사후 조건** | 새 티켓이 발급되고 기존 티켓은 무효화됨 |
| **API** | `POST /api/tickets/{reservationId}/reissue` |

### T-06 입장 완료 처리 (Mark Entered)

| 항목 | 내용 |
|-----|------|
| **목적** | 입장 완료 상태 변경 (재입장 방지) |
| **사전 조건** | 입장 관리자 권한, 티켓 검증 완료 |
| **정상 흐름** | 1. 입장 관리자가 입장 승인<br>2. 시스템이 예약에 입장 완료 시간 기록<br>3. 시스템이 입장 완료 메시지 반환 |
| **예외 흐름** | - |
| **사후 조건** | 재입장 불가 |
| **API** | `POST /api/tickets/{reservationId}/enter` |

## Security Mechanisms

| 항목 | 구현 방안 |
|-----|----------|
| 위변조 방지 | HMAC-SHA256 서명 |
| 재발급 보안 | revoked 키로 기존 티켓 무효화, 새 서명 발급 |
| 복제 방지 | 입장 완료 처리 후 재입장 불가 |
| 만료 관리 | 공연 일 당일만 유효 |

## Data Model

```sql
-- 예약 테이블에 추가 컬럼
reservations (... , entered_at, ticket_issued_at, ticket_revoked)
```

## Business Rules

| Rule ID | Rule | Description |
|---------|------|-------------|
| BR-T-01 | 티켓 유효기간 | 공연 당일만 유효 |
| BR-T-02 | 재발급 횟수 제한 | 없음 (무제한 재발급 가능) |
| BR-T-03 | 재입장 방지 | 입장 완료 후 재입장 불가 |
| BR-T-04 | QR 오류 정정 | 30% 복원 가능 |
