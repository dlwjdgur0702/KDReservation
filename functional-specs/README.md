# Functional Specifications

대규모 홀 실시간 예약 시스템 기능 명세서입니다.

## Document Structure

### 1. [Overview](overview.md)
시스템 개요, 핵심 요구사항, 용어 정의

### 2. [Domain Architecture](domain-architecture.md)
도메인 간 관계, 컨텍스트 맵, 액터 정의

### 3. Domain Specifications

| Domain | File | Description |
|--------|------|-------------|
| 회원 (User) | [user-domain.md](user-domain.md) | 회원가입, 로그인, 본인 확인, 마이페이지 |
| 공연 (Performance) | [performance-domain.md](performance-domain.md) | 공연/회차 조회, 인기 구역 |
| 좌석 (Seat) | [seat-domain.md](seat-domain.md) | 좌석 조회, 잠금/해제, 실시간 동기화 |
| 예약 (Reservation) | [reservation-domain.md](reservation-domain.md) | 예약 생성/조회/취소, 자동 취소 |
| 결제 (Payment) | [payment-domain.md](payment-domain.md) | 결제 준비/확정, 환불 |
| 티켓 (Ticket) | [ticket-domain.md](ticket-domain.md) | QR 티켓 발급, 검증, 입장 |
| 알림 (Notification) | [notification-domain.md](notification-domain.md) | 각종 알림 발송 |

### 4. [Cross-Domain Scenarios](cross-domain-scenarios.md)
전체 사용자 시나리오, 도메인 간 데이터 흐름

### 5. [Technical Specifications](technical-specs.md)
API 공통 사항, 에러 코드, 보안 명세

### 6. [Appendix](appendix.md)
용어 사전, 참고 문서, 상태 코드 참조

## Quick Links

- [API Endpoints Summary](technical-specs.md#116-api-endpoint-summary)
- [Error Codes](technical-specs.md#114-error-codes)
- [Business Rules](user-domain.md#business-rules)
- [Data Models](appendix.md#123-database-schema-reference)
- [WebSocket Endpoints](technical-specs.md#116-websocket-endpoints)

## Version

- **Version**: 1.0
- **Date**: 2026-02-24
- **Based on**: [System Design v2](../docs/plans/2026-02-24-2-venue-reservation-system-design.md)
