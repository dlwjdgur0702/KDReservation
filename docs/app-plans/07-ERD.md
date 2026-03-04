# 야구 경기 예약 시스템 ERD

---

## 버전 정보
- **버전**: 1.1
- **작성일**: 2026-03-04
- **수정일**: 2026-03-04
- **작성자**: KDReservation Team
- **상태**: 초안
- **변경이력**:
  - v1.1 (2026-03-04): Users 테이블에 password 필드 추가 (이메일+비밀번호 로그인 지원)
  - v1.0 (2026-03-04): 초기 버전

---

## 1. 전체 ERD

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              tbl_users                                 │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  email                  │ VARCHAR(255)│ UNIQUE                        │
│  password               │ VARCHAR(255)│ (NULL 허용, 소셜 로그인 시)    │
│  name                   │ VARCHAR(100)│                               │
│  phone                  │ VARCHAR(20) │                               │
│  phone_verified         │ BOOLEAN     │ DEFAULT FALSE                 │
│  provider               │ VARCHAR(50) │ (kakao, naver, google, none)  │
│  provider_id            │ VARCHAR(255)│                               │
│  status                 │ VARCHAR(20) │ (ACTIVE, INACTIVE, WITHDRAWN) │
│  role                   │ VARCHAR(20) │ (USER, ADMIN)                 │
│  created_at             │ DATETIME    │                               │
│  updated_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 1:N
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          tbl_reservations                              │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  user_id (FK)           │ BIGINT      │ → tbl_users.id                │
│  schedule_id (FK)       │ BIGINT      │ → tbl_match_schedules.id      │
│  reservation_code       │ VARCHAR(20) │ UNIQUE                        │
│  total_amount           │ BIGINT      │                               │
│  status                 │ VARCHAR(20) │ (PENDING, CONFIRMED, CANCELED)│
│  expires_at             │ DATETIME    │                               │
│  created_at             │ DATETIME    │                               │
│  updated_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 1:N
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       tbl_reservation_seats                            │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  reservation_id (FK)    │ BIGINT      │ → tbl_reservations.id         │
│  seat_id (FK)           │ BIGINT      │ → tbl_seats.id                │
│  price                  │ BIGINT      │                               │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                          tbl_match_schedules                            │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  match_id (FK)          │ BIGINT      │ → tbl_matches.id              │
│  match_date             │ DATETIME    │                               │
│  booking_start_time     │ DATETIME    │                               │
│  max_tickets_per_user   │ INT         │ DEFAULT 4                     │
│  total_seats            │ INT         │                               │
│  available_seats        │ INT         │                               │
│  created_at             │ DATETIME    │                               │
│  updated_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    ▲
                                    │ N:1
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                             tbl_matches                                │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  title                  │ VARCHAR(255)│                               │
│  home_team_id (FK)      │ BIGINT      │ → tbl_teams.id                │
│  away_team_id (FK)      │ BIGINT      │ → tbl_teams.id                │
│  stadium_id (FK)        │ BIGINT      │ → tbl_stadiums.id             │
│  created_at             │ DATETIME    │                               │
│  updated_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ▼                               ▼
┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│            tbl_teams                │  │         tbl_stadiums            │
├─────────────────────────────────────┤  ├─────────────────────────────────┤
│  id (PK)           │ BIGINT         │  │  id (PK)        │ BIGINT       │
│  name             │ VARCHAR(100)   │  │  name          │ VARCHAR(255)  │
│  logo_url         │ VARCHAR(500)   │  │  address       │ VARCHAR(500)  │
│  created_at       │ DATETIME       │  │  total_seats   │ INT           │
│  updated_at       │ DATETIME       │  │  created_at    │ DATETIME      │
└─────────────────────────────────────┘  │  updated_at    │ DATETIME      │
                                        └─────────────────────────────────┘
                                                    │
                                                    │ 1:N
                                                    ▼
                                        ┌─────────────────────────────────┐
                                        │       tbl_seat_sections         │
                                        ├─────────────────────────────────┤
                                        │  id (PK)        │ BIGINT       │
                                        │  stadium_id (FK) │ BIGINT       │
                                        │  name           │ VARCHAR(100) │
                                        │  floor          │ INT          │
                                        │  base_price     │ BIGINT       │
                                        │  row_count      │ INT          │
                                        │  col_count      │ INT          │
                                        └─────────────────────────────────┘
                                                    │
                                                    │ 1:N
                                                    ▼
                                        ┌─────────────────────────────────┐
                                        │          tbl_seats              │
                                        ├─────────────────────────────────┤
                                        │  id (PK)         │ BIGINT      │
                                        │  schedule_id (FK)│ BIGINT      │
                                        │  section_id (FK) │ BIGINT      │
                                        │  row_name        │ VARCHAR(10) │
                                        │  seat_number     │ INT         │
                                        │  price           │ BIGINT      │
                                        │  status          │ VARCHAR(20) │
                                        │  locked_at       │ DATETIME    │
                                        │  locked_by       │ BIGINT      │
                                        │  created_at      │ DATETIME    │
                                        │  updated_at      │ DATETIME    │
                                        └─────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           tbl_payments                                 │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  reservation_id (FK)    │ BIGINT      │ → tbl_reservations.id         │
│  provider               │ VARCHAR(50) │ (kakaopay, naverpay, toss,   │
│                         │             │  creditcard)                   │
│  payment_key            │ VARCHAR(255)│                               │
│  amount                 │ BIGINT      │                               │
│  status                 │ VARCHAR(20) │ (PENDING, PAID, REFUNDED,     │
│                         │             │  FAILED)                       │
│  paid_at                │ DATETIME    │                               │
│  created_at             │ DATETIME    │                               │
│  updated_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ 1:N
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                            tbl_refunds                                  │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  payment_id (FK)        │ BIGINT      │ → tbl_payments.id             │
│  refund_amount          │ BIGINT      │                               │
│  refund_reason          │ VARCHAR(255)│                               │
│  status                 │ VARCHAR(20) │ (PENDING, COMPLETED, FAILED)  │
│  processed_at           │ DATETIME    │                               │
│  created_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                       tbl_refund_policies                              │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  match_id (FK)          │ BIGINT      │ → tbl_matches.id              │
│  days_before_event      │ INT         │                               │
│  refund_rate            │ INT         │ (0~100)                       │
│  description            │ VARCHAR(255)│                               │
│  created_at             │ DATETIME    │                               │
│  updated_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                         tbl_notifications                              │
├─────────────────────────────────────────────────────────────────────────┤
│  id (PK)                │ BIGINT      │ AUTO_INCREMENT                │
│  user_id (FK)           │ BIGINT      │ → tbl_users.id                │
│  reservation_id (FK)    │ BIGINT      │ → tbl_reservations.id (NULL) │
│  type                   │ VARCHAR(50) │ (BOOKING, PAYMENT, CANCEL,   │
│                         │             │  REMINDER, CANCELLATION)       │
│  status                 │ VARCHAR(20) │ (PENDING, SENT, FAILED)       │
│  sent_at                │ DATETIME    │                               │
│  created_at             │ DATETIME    │                               │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 테이블 상세 설명

### 2.1 tbl_users

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 사용자 ID |
| email | VARCHAR(255) | UNIQUE | 이메일 |
| password | VARCHAR(255) | NULL 허용 | 비밀번호 (암호화, 소셜 로그인 시 NULL) |
| name | VARCHAR(100) | NOT NULL | 이름 |
| phone | VARCHAR(20) | UNIQUE | 휴대폰 번호 |
| phone_verified | BOOLEAN | DEFAULT FALSE | 휴대폰 인증 여부 |
| provider | VARCHAR(50) | - | 소셜 로그인 제공자 (kakao, naver, google, none) |
| provider_id | VARCHAR(255) | - | 소셜 계정 ID |
| status | VARCHAR(20) | - | 계정 상태 (ACTIVE, INACTIVE, WITHDRAWN) |
| role | VARCHAR(20) | - | 역할 (USER, ADMIN) |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.2 tbl_matches

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 매치 ID |
| title | VARCHAR(255) | NOT NULL | 매치 제목 |
| home_team_id | BIGINT | FK → tbl_teams.id | 홈팀 ID |
| away_team_id | BIGINT | FK → tbl_teams.id | 어웨이팀 ID |
| stadium_id | BIGINT | FK → tbl_stadiums.id | 경기장 ID |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.3 tbl_match_schedules

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 스케줄 ID |
| match_id | BIGINT | FK → tbl_matches.id | 매치 ID |
| match_date | DATETIME | NOT NULL | 경기 일시 |
| booking_start_time | DATETIME | NOT NULL | 예약 시작 시간 |
| max_tickets_per_user | INT | DEFAULT 4 | 1인당 최대 매수 |
| total_seats | INT | - | 총 좌석수 |
| available_seats | INT | - | 잔여석 |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.4 tbl_teams

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 팀 ID |
| name | VARCHAR(100) | NOT NULL | 팀명 |
| logo_url | VARCHAR(500) | - | 로고 URL |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.5 tbl_stadiums

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 경기장 ID |
| name | VARCHAR(255) | NOT NULL | 경기장명 |
| address | VARCHAR(500) | - | 주소 |
| total_seats | INT | - | 총 좌석수 |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.6 tbl_seat_sections

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 섹션 ID |
| stadium_id | BIGINT | FK → tbl_stadiums.id | 경기장 ID |
| name | VARCHAR(100) | NOT NULL | 섹션명 (프리미엄, 내야, 외야, 익원) |
| floor | INT | - | 층 |
| base_price | BIGINT | - | 기준 가격 |
| row_count | INT | - | 행 수 |
| col_count | INT | - | 열 수 |

### 2.7 tbl_seats

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 좌석 ID |
| schedule_id | BIGINT | FK → tbl_match_schedules.id | 스케줄 ID |
| section_id | BIGINT | FK → tbl_seat_sections.id | 섹션 ID |
| row_name | VARCHAR(10) | - | 행명 (A, B, C...) |
| seat_number | INT | - | 좌석 번호 |
| price | BIGINT | - | 가격 |
| status | VARCHAR(20) | - | 상태 (AVAILABLE, LOCKED, SOLD) |
| locked_at | DATETIME | - | 잠금 시간 |
| locked_by | BIGINT | FK → tbl_users.id | 잠금 사용자 ID |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.8 tbl_reservations

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 예약 ID |
| user_id | BIGINT | FK → tbl_users.id | 사용자 ID |
| schedule_id | BIGINT | FK → tbl_match_schedules.id | 스케줄 ID |
| reservation_code | VARCHAR(20) | UNIQUE, NOT NULL | 예약 코드 |
| total_amount | BIGINT | - | 총 금액 |
| status | VARCHAR(20) | - | 상태 |
| expires_at | DATETIME | - | 만료 시간 |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.9 tbl_reservation_seats

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | ID |
| reservation_id | BIGINT | FK → tbl_reservations.id | 예약 ID |
| seat_id | BIGINT | FK → tbl_seats.id | 좌석 ID |
| price | BIGINT | - | 가격 |

### 2.10 tbl_payments

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 결제 ID |
| reservation_id | BIGINT | FK → tbl_reservations.id | 예약 ID |
| provider | VARCHAR(50) | - | 결제 제공자 |
| payment_key | VARCHAR(255) | UNIQUE | 결제 키 |
| amount | BIGINT | - | 결제 금액 |
| status | VARCHAR(20) | - | 상태 |
| paid_at | DATETIME | - | 결제 완료 시간 |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.11 tbl_refunds

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 환불 ID |
| payment_id | BIGINT | FK → tbl_payments.id | 결제 ID |
| refund_amount | BIGINT | - | 환불 금액 |
| refund_reason | VARCHAR(255) | - | 환불 사유 |
| status | VARCHAR(20) | - | 상태 |
| processed_at | DATETIME | - | 처리 완료 시간 |
| created_at | DATETIME | - | 생성일 |

### 2.12 tbl_refund_policies

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | ID |
| match_id | BIGINT | FK → tbl_matches.id | 매치 ID |
| days_before_event | INT | - | 경기 n일 전 |
| refund_rate | INT | - | 환불율 (0~100) |
| description | VARCHAR(255) | - | 설명 |
| created_at | DATETIME | - | 생성일 |
| updated_at | DATETIME | - | 수정일 |

### 2.13 tbl_notifications

| 컬럼 | 타입 | 제약조건 | 설명 |
|-----|------|----------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 알림 ID |
| user_id | BIGINT | FK → tbl_users.id | 사용자 ID |
| reservation_id | BIGINT | FK → tbl_reservations.id (NULL 허용) | 예약 ID |
| type | VARCHAR(50) | - | 알림 타입 |
| status | VARCHAR(20) | - | 상태 |
| sent_at | DATETIME | - | 발송 시간 |
| created_at | DATETIME | - | 생성일 |

---

## 3. 인덱스

### 3.1 필수 인덱스

| 테이블 | 인덱스 | 컬럼 | 타입 |
|-------|--------|------|------|
| tbl_users | idx_email | email | UNIQUE |
| tbl_users | idx_phone | phone | UNIQUE |
| tbl_reservations | idx_user_status | user_id, status | INDEX |
| tbl_reservations | idx_code | reservation_code | UNIQUE |
| tbl_seats | idx_schedule_status | schedule_id, status | INDEX |
| tbl_seats | idx_locked | locked_at, status | INDEX |
| tbl_payments | idx_reservation | reservation_id | INDEX |
| tbl_payments | idx_key | payment_key | UNIQUE |
| tbl_notifications | idx_user | user_id, created_at | INDEX |

### 3.2 성능 인덱스

| 테이블 | 인덱스 | 컬럼 | 용도 |
|-------|--------|------|------|
| tbl_match_schedules | idx_match_date | match_date | 날짜별 조회 |
| tbl_reservations | idx_created | created_at | 최근 예약 조회 |
| tbl_seats | idx_section_status | section_id, status | 섹션별 좌석 조회 |

---

## 4. 관계 정의

| 관계 | 테이블 1 | 테이블 2 | 카디널리티 |
|-----|---------|---------|----------|
| 사용자-예약 | tbl_users | tbl_reservations | 1:N |
| 예약-예약좌석 | tbl_reservations | tbl_reservation_seats | 1:N |
| 예약-좌석 | tbl_reservation_seats | tbl_seats | N:1 |
| 매치-스케줄 | tbl_matches | tbl_match_schedules | 1:N |
| 스케줄-좌석 | tbl_match_schedules | tbl_seats | 1:N |
| 경기장-섹션 | tbl_stadiums | tbl_seat_sections | 1:N |
| 섹션-좌석 | tbl_seat_sections | tbl_seats | N:1 |
| 매치-팀(홈) | tbl_matches | tbl_teams | N:1 |
| 매치-팀(어웨이) | tbl_matches | tbl_teams | N:1 |
| 매치-경기장 | tbl_matches | tbl_stadiums | N:1 |
| 예약-결제 | tbl_reservations | tbl_payments | 1:1 |
| 결제-환불 | tbl_payments | tbl_refunds | 1:N |
| 매치-환불정책 | tbl_matches | tbl_refund_policies | 1:N |
| 사용자-알림 | tbl_users | tbl_notifications | 1:N |
| 예약-알림 | tbl_reservations | tbl_notifications | 1:N |
