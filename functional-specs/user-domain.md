# User Domain (회원 도메인)

## Overview

회원 도메인은 사용자의 인증, 인가, 개인 정보 관리를 담당합니다.

## Function List

| Function ID | Name | Description |
|-------------|------|-------------|
| U-01 | 회원가입 | 이메일 기반 회원가입 |
| U-02 | 로그인 | JWT 기반 로그인 |
| U-03 | 토큰 갱신 | Refresh Token으로 Access Token 갱신 |
| U-04 | 로그아웃 | 토큰 폐기 처리 |
| U-05 | 휴대폰 본인 확인 | 간편 인증 API로 본인 확인 |
| U-06 | 인증번호 확인 | 휴대폰 인증번호 검증 |
| U-07 | 내 정보 조회 | 내 정보 확인 |
| U-08 | 내 정보 수정 | 비밀번호, 이름 등 수정 |
| U-09 | 내 예약 내역 조회 | 페이지네이션 지원 |
| U-10 | 관심 공연 추가 | 공연을 관심 목록에 추가 |
| U-11 | 관심 공연 삭제 | 관심 목록에서 삭제 |
| U-12 | 관심 공연 조회 | 내 관심 공연 목록 |

## Detailed Functions

### U-01 회원가입 (Sign Up)

| 항목 | 내용 |
|-----|------|
| **목적** | 신규 사용자 가입 처리 |
| **사전 조건** | - |
| **정상 흐름** | 1. 사용자가 이메일, 비밀번호, 이름 입력<br>2. 시스템이 이메일 중복 확인<br>3. 시스템이 비밀번호 정책 검증 (8자 이상, 영문+숫자)<br>4. 시스템이 회원 생성<br>5. 시스템이 JWT 토큰 발급 |
| **예외 흐름** | 1-a. 이미 가입된 이메일: "이미 가입된 이메일입니다" 반환<br>2-a. 비밀번호 정책 위반: "비밀번호는 8자 이상, 영문+숫자 조합이어야 합니다" 반환<br>4-a. DB 오류: "회원가입에 실패했습니다" 반환 |
| **사후 조건** | 회원이 생성되고 토큰이 발급됨 |
| **API** | `POST /api/auth/register` |
| **UI 요구사항** | 이메일, 비밀번호, 비밀번호 확인, 이름 입력 폼 |

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "name": "홍길동"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동"
  }
}
```

### U-02 로그인 (Login)

| 항목 | 내용 |
|-----|------|
| **목적** | 등록된 사용자 인증 및 토큰 발급 |
| **사전 조건** | 회원가입 완료 |
| **정상 흐름** | 1. 사용자가 이메일, 비밀번호 입력<br>2. 시스템이 회원 존재 여부 확인<br>3. 시스템이 비밀번호 검증<br>4. 시스템이 Access Token, Refresh Token 발급<br>5. Refresh Token을 Redis에 저장 |
| **예외 흐름** | 2-a. 존재하지 않는 이메일: "존재하지 않는 회원입니다" 반환<br>3-a. 비밀번호 불일치: "이메일 또는 비밀번호가 올바르지 않습니다" 반환 |
| **사후 조건** | 토큰이 발급되고 Redis에 저장됨 |
| **API** | `POST /api/auth/login` |

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

### U-05 휴대폰 본인 확인 (Phone Verification)

| 항목 | 내용 |
|-----|------|
| **목적** | 휴대폰 번호로 본인 확인 |
| **사전 조건** | 로그인 상태 |
| **정상 흐름** | 1. 사용자가 휴대폰 번호 입력<br>2. 시스템이 휴대폰 번호 포맷 검증<br>3. 시스템이 간편 인증 API 요청<br>4. 통신사 서버가 인증번호 발송<br>5. 시스템이 인증 시도 정보를 Redis에 임시 저장 (5분 TTL) |
| **예외 흐름** | 2-a. 잘못된 형식: "올바른 휴대폰 번호를 입력해주세요" 반환<br>3-a. 통신사 API 오류: "인증 요청에 실패했습니다. 잠시 후 다시 시도해주세요" 반환 |
| **사후 조건** | 인증번호가 발송됨 |
| **API** | `POST /api/auth/phone/verify` |

**Request:**
```json
{
  "phone": "01012345678"
}
```

### U-06 인증번호 확인 (Verify Code)

| 항목 | 내용 |
|-----|------|
| **목적** | 발송된 인증번호 검증 |
| **사전 조건** | 휴대폰 본인 확인 요청 완료 |
| **정상 흐름** | 1. 사용자가 인증번호 입력<br>2. 시스템이 Redis에서 인증 정보 조회<br>3. 시스템이 인증번호 검증<br>4. 시스템이 users 테이블 phone_verified 업�데이트 |
| **예외 흐름** | 2-a. 인증 정보 만료: "인증 시간이 만료되었습니다. 다시 요청해주세요" 반환<br>3-a. 인증번호 불일치: "인증번호가 올바르지 않습니다" 반환 (3회까지 재시도 가능)<br>3-b. 재시도 초과: "인증 실패 횟수를 초과했습니다. 다시 요청해주세요" 반환 |
| **사후 조건** | 휴대폰 본인 확인 완료 |
| **API** | `POST /api/auth/phone/confirm` |

### U-09 내 예약 내역 조회 (My Reservations)

| 항목 | 내용 |
|-----|------|
| **목적** | 사용자의 예약 내역 조회 |
| **사전 조건** | 로그인 상태 |
| **정상 흐름** | 1. 사용자가 예약 내역 조회 요청<br>2. 시스템이 사용자의 예약 목록 조회<br>3. 시스템이 페이지네이션 적용하여 반환 |
| **예외 흐름** | - |
| **사후 조건** | - |
| **API** | `GET /api/users/me/reservations?page=0&size=20` |

## Data Model

```sql
users (id, email, password_hash, name, phone, phone_verified, status, created_at, updated_at)
refresh_tokens (id, user_id, token, expires_at, revoked, created_at)
user_favorites (id, user_id, performance_id, created_at)
```

## Business Rules

| Rule ID | Rule | Description |
|---------|------|-------------|
| BR-U-01 | 이메일 중복 불가 | 동일 이메일로 가입 불가 |
| BR-U-02 | 비밀번호 정책 | 8자 이상, 영문+숫자 조합 |
| BR-U-03 | 토큰 만료 | Access Token 1시간, Refresh Token 2주 |
| BR-U-04 | 인증번호 유효기간 | 5분 |
| BR-U-05 | 인증번호 재시도 제한 | 3회 |
