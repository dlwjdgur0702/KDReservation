# Technical Specifications (기술 명세)

## 11.1 API Common Specifications

| 항목 | 내용 |
|-----|------|
| Base URL | `/api` |
| 데이터 형식 | JSON |
| 문자 인코딩 | UTF-8 |
| 인증 | Bearer Token (JWT) |
| 타임아웃 | 30초 (결제 API: 120초) |

## 11.2 Common Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { /* 실제 데이터 */ }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "사용자에게 보여질 메시지",
    "details": "디버깅용 상세 정보 (개발 환경만)"
  }
}
```

## 11.3 HTTP Status Codes

| 상태 코드 | 설명 | 사용 예시 |
|----------|------|----------|
| 200 | 성공 | GET 요청 성공 |
| 201 | 생성됨 | POST 생성 성공 |
| 204 | 내용 없음 | DELETE 성공 |
| 400 | 잘못된 요청 | 파라미터 오류 |
| 401 | 인증되지 않음 | 토큰 없음/만료 |
| 403 | 권한 없음 | 소유자 불일치 |
| 404 | 찾을 수 없음 | 리소스 없음 |
| 409 | 충돌 | 중복 데이터 |
| 429 | 요청过多 | Rate Limiting |
| 500 | 서버 오류 | 내부 오류 |

## 11.4 Error Codes

| 코드 | 설명 |
|-----|------|
| AUTH_001 | 토큰이 없습니다 |
| AUTH_002 | 토큰이 만료되었습니다 |
| AUTH_003 | 잘못된 토큰입니다 |
| USER_001 | 이미 가입된 이메일입니다 |
| USER_002 | 존재하지 않는 회원입니다 |
| USER_003 | 비밀번호가 올바르지 않습니다 |
| SEAT_001 | 이미 선택된 좌석입니다 |
| SEAT_002 | 좌석 잠금에 실패했습니다 |
| RESERV_001 | 존재하지 않는 예약입니다 |
| RESERV_002 | 예약 시간이 만료되었습니다 |
| PAY_001 | 결제 준비에 실패했습니다 |
| PAY_002 | 결제 승인에 실패했습니다 |
| REFUND_001 | 환불이 불가한 시점입니다 |

## 11.5 API Endpoint Summary

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | 회원가입 |
| POST | /api/auth/login | 로그인 |
| POST | /api/auth/refresh | 토큰 갱신 |
| POST | /api/auth/logout | 로그아웃 |
| POST | /api/auth/phone/verify | 휴대폰 본인 확인 요청 |
| POST | /api/auth/phone/confirm | 인증번호 확인 |

### Performance

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/performances | 공연 목록 조회 |
| GET | /api/performances/{id} | 공연 상세 조회 |
| GET | /api/performances/{id}/schedules | 회차 목록 조회 |
| GET | /api/schedules/{scheduleId}/sections | 섹션 목록 조회 |
| GET | /api/schedules/{scheduleId}/sections/{sectionId}/seats | 섹션별 좌석 조회 |
| GET | /api/schedules/{scheduleId}/seats | 전체 좌석 조회 |
| GET | /api/schedules/{scheduleId}/sections/popularity | 인기 구역 조회 |

### Seat

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/seats/lock | 좌석 잠금 |
| DELETE | /api/seats/unlock | 좌석 잠금 해제 |

### Reservation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/reservations | 예약 생성 |
| GET | /api/reservations/{code} | 예약 조회 |
| GET | /api/reservations/{code}/status | 예약 상태 조회 (폴링용) |
| POST | /api/reservations/{code}/cancel | 예약 취소 |

### Payment

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/payment-methods | 결제 수단 목록 |
| POST | /api/payments/prepare | 결제 준비 |
| POST | /api/payments/confirm | 결제 확정 |
| POST | /api/payments/callback | PG사 웹훅 |
| POST | /api/payments/{paymentId}/refund | 환불 요청 |
| POST | /api/payments/{paymentId}/refund/confirm | 환불 확정 |

### Ticket

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tickets/{reservationId} | 티켓 조회 |
| GET | /api/tickets/{reservationId}/qr | QR 티켓 이미지 |
| POST | /api/tickets/verify | 티켓 검증 (입장 관리자) |
| POST | /api/tickets/{reservationId}/reissue | 티켓 재발급 |
| POST | /api/tickets/{reservationId}/enter | 입장 완료 처리 |

### User (My Page)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/me | 내 정보 조회 |
| PUT | /api/users/me | 내 정보 수정 |
| GET | /api/users/me/reservations | 내 예약 내역 |
| GET | /api/users/me/favorites | 관심 공연 목록 |
| POST | /api/users/me/favorites | 관심 공연 추가 |
| DELETE | /api/users/me/favorites/{id} | 관심 공연 삭제 |

## 11.6 WebSocket Endpoints

| Destination | Purpose | Message Format |
|-------------|---------|----------------|
| /topic/seats/{scheduleId} | 좌석 상태 브로드캐스트 | `{"seatId": 1001, "status": "LOCKED", "userId": 123}` |
| /topic/sections/{scheduleId}/popularity | 인기 구역 업데이트 | `{"sectionId": 1, "popularityScore": 85, "color": "red"}` |
| /topic/schedule/{scheduleId} | 회차 정보 업데이트 | `{"availableSeats": 1523, "totalSeats": 2000}` |
| /user/queue/reservation | 개별 예약 알림 | `{"reservationCode": "A3B7C9D2", "status": "PAID"}` |

## 11.7 Scheduled Jobs

| Job | Schedule | Description |
|-----|----------|-------------|
| cleanupExpiredLocks | fixedRate = 30s | 만료된 좌석 잠금 정리 |
| cleanupExpiredReservations | fixedRate = 60s | 만료된 예약 정리 |
| performanceDayNotification | cron = "0 0 9 * * ?" | 공연 당일 알림 (오전 9시) |
| performanceStartNotification | cron = "0 0 * * * ?" | 공연 시작 1시간 전 알림 (매시 정각) |

## 11.8 Security Specifications

### Authentication

| 항목 | 내용 |
|-----|------|
| Access Token 만료 | 1시간 |
| Refresh Token 만료 | 2주 |
| 토큰 저장소 | Redis |
| 비밀번호 해싱 | BCrypt |

### Rate Limiting

| 대상 | 제한 |
|-----|------|
| 사용자별 | 100req/min |
| IP별 | 1000req/min |

### Data Encryption

| 항목 | 방식 |
|-----|------|
| QR 페이로드 | AES-256-GCM |
| QR 서명 | HMAC-SHA256 |
| 웹훅 서명 | HMAC-SHA256 |
| 비밀번호 | BCrypt |

## 11.9 Technology Stack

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
