# Identity Context 인증 설계

**작성일**: 2025-02-22
**작성자**: Claude
**상태**: 승인됨

---

## 1. 개요

### 1.1 목적
B2B2C Welfare Mall System의 인증 기능을 구현하기 위한 설계 문서입니다.

### 1.2 범위
- JWT 기반 인증 (액세스 토큰 1시간, 리프레시 토큰 7일)
- Role, User 엔티티 및 CRUD
- 로그인/로그아웃/토큰 갱신 API
- Spring Security 통합

---

## 2. 아키텍처

### 2.1 레이어 구조

```
Presentation (Controller)
    ↓
Application (Service)
    ↓
Domain (Entity, Domain Service)
    ↓
Infrastructure (Repository)
```

### 2.2 바운디드 컨텍스트 패키지 구조

```
com.team_tree.urmole
└── identity
    ├── application
    │   ├── AuthService
    │   └── dto
    ├── domain
    │   ├── Role
    │   ├── User
    │   ├── RefreshToken
    │   └── JwtTokenProvider
    ├── infrastructure
    │   ├── UserRepository
    │   ├── RoleRepository
    │   └── RefreshTokenRepository
    └── interfaces
        └── AuthController
```

---

## 3. 엔티티

### 3.1 Role

| 필드 | 타입 | 설명 |
|------|------|------|
| id | UUID | PK |
| code | String | 역할 코드 (유니크) |
| name | String | 역할명 |
| description | String | 설명 |
| createdAt | LocalDateTime | 생성일시 |

### 3.2 User

| 필드 | 타입 | 설명 |
|------|------|------|
| id | UUID | PK |
| employeeId | UUID | FK (Employee) |
| email | String | 이메일 (유니크) |
| password | String | 비밀번호 (bcrypt) |
| role | Role | FK (Role) |
| lastLoginAt | LocalDateTime | 마지막 로그인 |
| createdAt | LocalDateTime | 생성일시 |
| updatedAt | LocalDateTime | 수정일시 |

---

## 4. API 명세

| 메서드 | 경로 | 설명 | Request | Response |
|--------|------|------|---------|----------|
| POST | /api/auth/login | 로그인 | LoginRequest | LoginResponse |
| POST | /api/auth/logout | 로그아웃 | - | 204 |
| POST | /api/auth/refresh | 토큰 갱신 | RefreshRequest | RefreshResponse |
| GET | /api/auth/me | 내 정보 | - | UserInfo |

---

## 5. 기술 스택

- Spring Boot 4.1.0
- Spring Security
- Spring Data JPA
- jjwt 0.12.6
- MariaDB 11.4
- Redis 7.2
- Flyway

---

## 6. 인프라

### 6.1 Docker Compose
- MariaDB (포트 3306)
- Redis (포트 6379)

### 6.2 마이그레이션
- V1__Create_Role_Table.sql
- V2__Create_User_Table.sql
- V3__Insert_Initial_Roles.sql

---

## 7. 구현 순서

1. Docker Compose 설정
2. build.gradle 의존성 추가
3. application.yml 설정
4. Flyway 마이그레이션
5. 엔티티 구현 (Role, User)
6. Repository 구현
7. JwtTokenProvider 구현
8. AuthService 구현
9. Spring Security 설정
10. AuthController 구현
11. 테스트 작성
