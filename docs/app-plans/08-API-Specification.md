# 야구 경기 예약 시스템 API 명세서

---

## 버전 정보
- **버전**: 1.0
- **작성일**: 2026-03-04
- **작성자**: KDReservation Team
- **상태**: 초안
- **Base URL**: `https://api.example.com/v1`
- **Admin Base URL**: `https://admin.example.com/api/v1`

---

## 1. 인증 API

### 1.1 소셜 로그인

#### 소셜 로그인 URL 요청
```http
GET /auth/oauth/{provider}
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| provider | string | Y | kakao, naver, google |
| redirect_uri | string | Y | 콜백 URL |

**Response 302**: 소셜 로그인 페이지로 리다이렉트

#### 소셜 로그인 콜백
```http
GET /auth/oauth/{provider}/callback
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| code | string | Y | 인증 코드 |
| state | string | N | 상태 토큰 |

**Response 200 OK**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동",
    "role": "USER"
  }
}
```

### 1.2 휴대폰 본인확인 회원가입

#### 인증번호 요청
```http
POST /auth/phone/verify
```

**Request Body**
```json
{
  "phone": "01012345678"
}
```

**Response 200 OK**
```json
{
  "expiresIn": 180,
  "message": "인증번호가 발송되었습니다"
}
```

#### 인증번호 확인 및 회원가입
```http
POST /auth/phone/confirm
```

**Request Body**
```json
{
  "phone": "01012345678",
  "code": "123456",
  "name": "홍길동"
}
```

**Response 200 OK**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "phone": "01012345678",
    "name": "홍길동",
    "role": "USER"
  }
}
```

### 1.3 토큰 갱신

```http
POST /auth/refresh
```

**Request Body**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response 200 OK**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

## 2. 팀 API

### 2.1 팀 목록 조회

```http
GET /teams
```

**Response 200 OK**
```json
{
  "teams": [
    {
      "id": 1,
      "name": "홈팀",
      "logoUrl": "https://example.com/logo1.png"
    },
    {
      "id": 2,
      "name": "어웨이팀",
      "logoUrl": "https://example.com/logo2.png"
    }
  ]
}
```

### 2.2 팀 상세 조회

```http
GET /teams/{id}
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| id | long | Y | 팀 ID |

**Response 200 OK**
```json
{
  "id": 1,
  "name": "홈팀",
  "logoUrl": "https://example.com/logo1.png",
  "createdAt": "2026-03-01T00:00:00",
  "updatedAt": "2026-03-01T00:00:00"
}
```

---

## 3. 경기장 API

### 3.1 경기장 목록 조회

```http
GET /stadiums
```

**Response 200 OK**
```json
{
  "stadiums": [
    {
      "id": 1,
      "name": "잠실야구장",
      "address": "서울 송파구 올림픽로 25",
      "totalSeats": 25000
    },
    {
      "id": 2,
      "name": "수원야구장",
      "address": "경기도 수원시...",
      "totalSeats": 20000
    }
  ]
}
```

### 3.2 경기장 상세 조회

```http
GET /stadiums/{id}
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| id | long | Y | 경기장 ID |

**Response 200 OK**
```json
{
  "id": 1,
  "name": "잠실야구장",
  "address": "서울 송파구 올림픽로 25",
  "totalSeats": 25000,
  "sections": [
    {
      "id": 1,
      "name": "프리미엄",
      "floor": 3,
      "basePrice": 150000,
      "rowCount": 10,
      "colCount": 20
    },
    {
      "id": 2,
      "name": "내야",
      "floor": 3,
      "basePrice": 80000,
      "rowCount": 20,
      "colCount": 30
    }
  ]
}
```

---

## 4. 매치/스케줄 API

### 4.1 매치 목록 조회

```http
GET /matches
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| month | int | N | 월 (1~12) |
| page | int | N | 페이지 (기본값: 1) |
| size | int | N | 페이지 크기 (기본값: 20) |

**Response 200 OK**
```json
{
  "matches": [
    {
      "id": 1,
      "title": "3월 홈팀 vs 어웨이팀",
      "homeTeam": {
        "id": 1,
        "name": "홈팀",
        "logoUrl": "https://example.com/logo1.png"
      },
      "awayTeam": {
        "id": 2,
        "name": "어웨이팀",
        "logoUrl": "https://example.com/logo2.png"
      },
      "stadium": {
        "id": 1,
        "name": "잠실야구장"
      },
      "upcomingSchedule": {
        "id": 1,
        "matchDate": "2026-03-15T14:00:00",
        "availableSeats": 1234
      }
    }
  ],
  "totalPages": 5,
  "totalElements": 100,
  "currentPage": 1
}
```

### 4.2 매치 상세 조회

```http
GET /matches/{matchId}
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| matchId | long | Y | 매치 ID |

**Response 200 OK**
```json
{
  "id": 1,
  "title": "3월 홈팀 vs 어웨이팀",
  "homeTeam": {
    "id": 1,
    "name": "홈팀",
    "logoUrl": "https://example.com/logo1.png"
  },
  "awayTeam": {
    "id": 2,
    "name": "어웨이팀",
    "logoUrl": "https://example.com/logo2.png"
  },
  "stadium": {
    "id": 1,
    "name": "잠실야구장",
    "address": "서울 송파구 올림픽로 25"
  },
  "schedules": [
    {
      "id": 1,
      "matchDate": "2026-03-15T14:00:00",
      "bookingStartTime": "2026-03-08T14:00:00",
      "totalSeats": 25000,
      "availableSeats": 1234,
      "bookingOpen": true
    }
  ]
}
```

---

## 5. 좌석 API

### 5.1 섹션 목록 조회

```http
GET /schedules/{scheduleId}/sections
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| scheduleId | long | Y | 스케줄 ID |

**Response 200 OK**
```json
{
  "sections": [
    {
      "id": 1,
      "name": "프리미엄",
      "floor": 3,
      "price": 150000,
      "totalSeats": 200,
      "availableSeats": 50
    },
    {
      "id": 2,
      "name": "내야",
      "floor": 3,
      "price": 80000,
      "totalSeats": 5000,
      "availableSeats": 800
    }
  ]
}
```

### 5.2 섹션별 좌석 조회

```http
GET /schedules/{scheduleId}/sections/{sectionId}/seats
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| scheduleId | long | Y | 스케줄 ID |
| sectionId | long | Y | 섹션 ID |

**Response 200 OK**
```json
{
  "seats": [
    {
      "id": 1,
      "rowName": "A",
      "seatNumber": 1,
      "price": 150000,
      "status": "AVAILABLE"
    },
    {
      "id": 2,
      "rowName": "A",
      "seatNumber": 2,
      "price": 150000,
      "status": "LOCKED",
      "lockedAt": "2026-03-10T10:30:00"
    },
    {
      "id": 3,
      "rowName": "A",
      "seatNumber": 3,
      "price": 150000,
      "status": "SOLD"
    }
  ]
}
```

### 5.3 좌석 잠금

```http
POST /seats/lock
```

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Request Body**
```json
{
  "scheduleId": 1,
  "seatIds": [1, 2, 3]
}
```

**Response 200 OK**
```json
{
  "lockedSeats": [
    {"id": 1, "status": "LOCKED"},
    {"id": 2, "status": "LOCKED"},
    {"id": 3, "status": "LOCKED"}
  ],
  "expiresAt": "2026-03-10T10:40:00"
}
```

**Error Response**
```json
{
  "code": "SEAT_ALREADY_LOCKED",
  "message": "이미 선택된 좌석이 포함되어 있습니다"
}
```

### 5.4 좌석 잠금 해제

```http
DELETE /seats/lock
```

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Request Body**
```json
{
  "scheduleId": 1,
  "seatIds": [1, 2, 3]
}
```

**Response 200 OK**
```json
{
  "unlockedSeats": [
    {"id": 1, "status": "AVAILABLE"},
    {"id": 2, "status": "AVAILABLE"},
    {"id": 3, "status": "AVAILABLE"}
  ]
}
```

---

## 6. 예약 API

### 6.1 예약 생성

```http
POST /reservations
```

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Request Body**
```json
{
  "scheduleId": 1,
  "seatIds": [1, 2, 3]
}
```

**Response 201 Created**
```json
{
  "id": 1,
  "reservationCode": "ABC12345",
  "totalAmount": 240000,
  "status": "PENDING",
  "expiresAt": "2026-03-10T10:40:00",
  "seats": [
    {
      "id": 1,
      "sectionName": "내야",
      "rowName": "A",
      "seatNumber": 1,
      "price": 80000
    },
    {
      "id": 2,
      "sectionName": "내야",
      "rowName": "A",
      "seatNumber": 2,
      "price": 80000
    },
    {
      "id": 3,
      "sectionName": "내야",
      "rowName": "A",
      "seatNumber": 3,
      "price": 80000
    }
  ]
}
```

### 6.2 예약 조회

```http
GET /reservations/{code}
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| code | string | Y | 예약 코드 |

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Response 200 OK**
```json
{
  "id": 1,
  "reservationCode": "ABC12345",
  "totalAmount": 240000,
  "status": "CONFIRMED",
  "match": {
    "id": 1,
    "title": "홈팀 vs 어웨이팀",
    "matchDate": "2026-03-15T14:00:00"
  },
  "seats": [
    {
      "sectionName": "내야",
      "rowName": "A",
      "seatNumber": 1,
      "price": 80000
    }
  ]
}
```

### 6.3 내 예약 목록

```http
GET /users/me/reservations
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| status | string | N | PENDING, CONFIRMED, CANCELED |
| page | int | N | 페이지 |
| size | int | N | 페이지 크기 |

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Response 200 OK**
```json
{
  "reservations": [
    {
      "id": 1,
      "reservationCode": "ABC12345",
      "totalAmount": 240000,
      "status": "CONFIRMED",
      "match": {
        "title": "홈팀 vs 어웨이팀",
        "matchDate": "2026-03-15T14:00:00"
      },
      "seats": ["내야 A열 1번", "내야 A열 2번", "내야 A열 3번"]
    }
  ],
  "totalPages": 3,
  "totalElements": 25,
  "currentPage": 1
}
```

### 6.4 예약 취소

```http
POST /reservations/{code}/cancel
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| code | string | Y | 예약 코드 |

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Response 200 OK**
```json
{
  "reservationCode": "ABC12345",
  "status": "CANCELED",
  "refundAmount": 240000,
  "refundExpectedDate": "2026-03-11"
}
```

---

## 7. 결제 API

### 7.1 결제 준비

```http
POST /payments/prepare
```

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Request Body**
```json
{
  "reservationCode": "ABC12345",
  "provider": "kakaopay",
  "amount": 240000
}
```

**Response 200 OK**
```json
{
  "paymentId": 1,
  "orderId": "ORDER123456789",
  "paymentUrl": "https://kakaopay.com/...",
  "expiresAt": "2026-03-10T10:50:00"
}
```

### 7.2 결제 확인 (웹훅)

```http
POST /payments/confirm
```

**Request Body** (PG사로부터 받은 데이터)
```json
{
  "paymentKey": "PG_PAYMENT_KEY",
  "orderId": "ORDER123456789",
  "amount": 240000
}
```

**Response 200 OK**
```json
{
  "paymentId": 1,
  "status": "PAID",
  "reservationCode": "ABC12345",
  "paidAt": "2026-03-10T10:35:00"
}
```

### 7.3 환불 요청

```http
POST /payments/{paymentId}/refund
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| paymentId | long | Y | 결제 ID |

**Request Header**
```
Authorization: Bearer {accessToken}
```

**Request Body**
```json
{
  "reason": "개인 사정"
}
```

**Response 200 OK**
```json
{
  "refundId": 1,
  "refundAmount": 216000,
  "status": "PENDING",
  "expectedDate": "2026-03-11"
}
```

---

## 8. 관리자 API

### 8.1 관리자 로그인 (2FA)

#### 1단계: 이메일/비밀번호
```http
POST /admin/auth/login
```

**Request Body**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response 200 OK**
```json
{
  "requiresTwoFactor": true,
  "tempToken": "temp_token_here"
}
```

#### 2단계: 이메일 인증번호
```http
POST /admin/auth/verify-2fa
```

**Request Body**
```json
{
  "tempToken": "temp_token_here",
  "code": "123456"
}
```

**Response 200 OK**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "admin": {
    "id": 1,
    "email": "admin@example.com"
  }
}
```

### 8.2 매치 관리

#### 매치 등록
```http
POST /admin/matches
```

**Request Header**
```
Authorization: Bearer {adminAccessToken}
```

**Request Body**
```json
{
  "title": "3월 홈팀 vs 어웨이팀",
  "homeTeamId": 1,
  "awayTeamId": 2,
  "stadiumId": 1
}
```

**Response 201 Created**
```json
{
  "id": 1,
  "title": "3월 홈팀 vs 어웨이팀",
  "homeTeam": {"id": 1, "name": "홈팀"},
  "awayTeam": {"id": 2, "name": "어웨이팀"},
  "stadium": {"id": 1, "name": "잠실야구장"}
}
```

#### 매치 수정
```http
PUT /admin/matches/{matchId}
```

**Response 200 OK**
```json
{
  "id": 1,
  "title": "수정된 제목",
  ...
}
```

#### 매치 삭제
```http
DELETE /admin/matches/{matchId}
```

**Response 204 No Content**

### 8.3 스케줄 관리

#### 스케줄 등록
```http
POST /admin/matches/{matchId}/schedules
```

**Request Body**
```json
{
  "matchDate": "2026-03-15T14:00:00",
  "bookingStartTime": "2026-03-08T14:00:00",
  "maxTicketsPerUser": 4
}
```

**Response 201 Created**
```json
{
  "id": 1,
  "matchDate": "2026-03-15T14:00:00",
  "bookingStartTime": "2026-03-08T14:00:00",
  "maxTicketsPerUser": 4,
  "totalSeats": 25000,
  "availableSeats": 25000
}
```

### 8.4 섹션 가격 관리

#### 섹션 가격 설정
```http
PUT /admin/sections/{sectionId}/price
```

**Request Body**
```json
{
  "price": 150000
}
```

**Response 200 OK**
```json
{
  "id": 1,
  "name": "프리미엄",
  "price": 150000
}
```

### 8.5 예약 관리

#### 예약 목록 조회
```http
GET /admin/reservations
```

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| matchId | long | N | 매치 ID |
| status | string | N | 예약 상태 |
| code | string | N | 예약 코드 검색 |
| page | int | N | 페이지 |
| size | int | N | 페이지 크기 |

**Response 200 OK**
```json
{
  "reservations": [
    {
      "id": 1,
      "reservationCode": "ABC12345",
      "user": {
        "name": "홍길동",
        "phone": "01012345678"
      },
      "match": {
        "title": "홈팀 vs 어웨이팀",
        "matchDate": "2026-03-15T14:00:00"
      },
      "seats": ["내야 A열 1번"],
      "totalAmount": 80000,
      "status": "CONFIRMED"
    }
  ],
  "totalPages": 50,
  "totalElements": 1000,
  "currentPage": 1
}
```

#### 예약 상세 조회
```http
GET /admin/reservations/{code}
```

**Response 200 OK**
```json
{
  "id": 1,
  "reservationCode": "ABC12345",
  "user": {
    "name": "홍길동",
    "phone": "01012345678",
    "email": "user@example.com"
  },
  "match": {...},
  "seats": [...],
  "payment": {
    "provider": "kakaopay",
    "amount": 80000,
    "paidAt": "2026-03-10T10:35:00"
  }
}
```

### 8.6 환불 정책 관리

#### 환불 정책 설정
```http
PUT /admin/matches/{matchId}/refund-policies
```

**Request Body**
```json
{
  "policies": [
    {"daysBeforeEvent": 7, "refundRate": 0},
    {"daysBeforeEvent": 3, "refundRate": 10},
    {"daysBeforeEvent": 1, "refundRate": 30},
    {"daysBeforeEvent": 0, "refundRate": 100}
  ]
}
```

**Response 200 OK**
```json
{
  "matchId": 1,
  "policies": [
    {"daysBeforeEvent": 7, "refundRate": 0, "description": "경기 7일 전까지 환불 수수료 0%"},
    {"daysBeforeEvent": 3, "refundRate": 10, "description": "경기 3일 전까지 환불 수수료 10%"},
    {"daysBeforeEvent": 1, "refundRate": 30, "description": "경기 1일 전까지 환불 수수료 30%"},
    {"daysBeforeEvent": 0, "refundRate": 100, "description": "경기 당일 환불 불가"}
  ]
}
```

### 8.7 알림 발송

#### 매치 일괄 알림 발송
```http
POST /admin/notifications/broadcast
```

**Request Body**
```json
{
  "matchId": 1,
  "type": "CANCELLATION",
  "title": "경기 취소 안내",
  "content": "우천으로 인해 경기가 취소되었습니다."
}
```

**Response 200 OK**
```json
{
  "notificationId": 1,
  "targetCount": 1000,
  "sentCount": 998,
  "failedCount": 2
}
```

---

## 9. WebSocket STOMP

### 9.1 연결

```
ws://api.example.com/ws
```

### 9.2 구독

#### 좌석 상태 구독
```
SUBSCRIBE /topic/seats/{scheduleId}
```

**메시지 포맷**
```json
{
  "scheduleId": 1,
  "seats": [
    {"id": 1, "status": "LOCKED"},
    {"id": 2, "status": "SOLD"}
  ]
}
```

#### 개별 알림 구독
```
SUBSCRIBE /user/queue/notifications
```

**메시지 포맷**
```json
{
  "type": "BOOKING_CONFIRMED",
  "title": "예약 완료",
  "content": "홈팀 vs 어웨이팀 예약이 완료되었습니다.",
  "reservationCode": "ABC12345"
}
```

---

## 10. 에러 응답

### 10.1 에러 포맷

```json
{
  "code": "ERROR_CODE",
  "message": "사용자에게 표시할 메시지",
  "details": {...}
}
```

### 10.2 공통 에러 코드

| 코드 | 메시지 | HTTP Status |
|-----|--------|-------------|
| UNAUTHORIZED | 인증이 필요합니다 | 401 |
| INVALID_TOKEN | 유효하지 않은 토큰입니다 | 401 |
| FORBIDDEN | 권한이 없습니다 | 403 |
| NOT_FOUND | 리소스를 찾을 수 없습니다 | 404 |
| CONFLICT | 이미 존재하는 리소스입니다 | 409 |
| RATE_LIMIT_EXCEEDED | 요청 횟수를 초과했습니다 | 429 |
| INTERNAL_ERROR | 서버 오류가 발생했습니다 | 500 |

### 10.3 도메인 에러 코드

| 코드 | 메시지 |
|-----|--------|
| SEAT_NOT_AVAILABLE | 선택한 좌석을 예약할 수 없습니다 |
| SEAT_ALREADY_LOCKED | 이미 선택된 좌석입니다 |
| RESERVATION_EXPIRED | 예약 시간이 만료되었습니다 |
| MAX_TICKETS_EXCEEDED | 1인당 최대 매수를 초과했습니다 |
| PAYMENT_FAILED | 결제에 실패했습니다 |
| REFUND_NOT_ALLOWED | 환불이 불가한 시기입니다 |
| MATCH_SCHEDULE_NOT_FOUND | 경기 일정을 찾을 수 없습니다 |
