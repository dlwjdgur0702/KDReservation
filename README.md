# KDReservation - 스포츠 경기 예약 시스템

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.13-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21-blue.svg)](https://openjdk.org/)
[![React](https://img.shields.io/badge/React-19.2.0-blue.svg)](https://reactjs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 목차

- [개요](#개요)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [시스템 아키텍처](#시스템-아키텍처)
- [프로젝트 구조](#프로젝트-구조)
- [도메인 모델](#도메인-모델)
- [API 문서](#api-문서)
- [데이터베이스 설계](#데이터베이스-설계)
- [인프라 및 배포](#인프라-및-배포)
- [개발 가이드](#개발-가이드)
- [운영 가이드](#운영-가이드)

---

## 개요

**KDReservation**은 축구 경기장의 좌석 예약을 위한 종합적인 스포츠 티켓팅 시스템입니다. 실시간 좌석 상태 동기화, 분산 좌석 락킹, 다중 결제 게이트웨이, QR 티켓 발급 및 OAuth 소셜 로그인을 지원하는 엔터프라이즈급 플랫폼입니다.

### 비즈니스 가치

- **실시간 좌석 동기화**: 여러 사용자가 동시에 좌석을 선택하더라도 데이터 일관성 보장
- **높은 동시성 처리**: Redis 기반 분산 락킹으로 초당 수천 건의 예약 요청 처리 가능
- **다양한 결제 방식**: 토스, 포트원 등 국내 주요 PG 연동
- **관리자 효율성**: 매치 스케줄 관리, 예약 현황 모니터링, 수익 분석 대시보드 제공

### 개발 배경

기존 스포츠 티켓팅 시스템의 문제점을 해결하기 위해 개발되었습니다:

- **과부하 문제**: 인기 경기의 서버 다운 현상
- **좌석 충돌**: 동시 예약 시 중복 예약 발생
- **사용자 경험**: 지연된 좌석 상태 업데이트
- **결제 실패**: 결제 완료 후 예약 실패 문제

---

## 주요 기능

### 사용자 기능

| 기능 | 설명 | 기술적 특징 |
|------|------|-----------|
| **예매 프로세스** | 경기 선택 → 좌석 선택 → 결제 → 티켓 발급 | WebSocket 실시간 동기화, 10분 결제 타이머 |
| **실시간 좌석 상태** | 다른 사용자의 좌석 선택 즉시 반영 | STOMP 프로토콜, 섹션 기반 토픽 구독 |
| **좌석 락킹** | 좌석 선택 시 분산 락으로 보호 | Redis ZSet + Lua 스크립트, 60초 TTL |
| **다중 결제** | 토스, 포트원, 카카오페이 등 | HMAC 서명 검증, 결제 금액 검증 |
| **QR 티켓** | 입장 시 QR코드 스캔 | ZXing 라이브러리, HMAC-SHA256 서명 |
| **마이페이지** | 예약 내역, 결제 내역 조회 | 커서 기반 페이지네이션 |
| **소셜 로그인** | 구글, 카카오 OAuth2 | JWT 토큰 기반 인증 |

### 관리자 기능

| 기능 | 설명 | 기술적 특징 |
|------|------|-----------|
| **경기 관리** | 매치 생성, 스케줄 설정, 경기 취소 | CRUD API, 상태 기계 |
| **좌석 관리** | 구역 생성, 좌석 배치, 가격 설정 | 좌석 유형, 뷰포인트 이미지 |
| **예약 모니터링** | 전체 예약 현황, 결제 내역 | 검색 필터, 페이징 |
| **대시보드** | 실시간 예약 수, 총 수익, 시스템 건강상태 | 병렬 헬스체크, 통계 집계 |
| **환불 처리** | 환불 요청 승인, 환불 내역 관리 | PG 연동, 티어별 수수료 |

### 시스템 기능

| 기능 | 설명 | 구현 방식 |
|------|------|-----------|
| **예약 만료 처리** | 10분 내 결제하지 않은 예약 자동 취소 | Spring @Scheduled, 30초마다 실행 |
| **락 만료 정리** | 60초 이상 갱신되지 않은 좌석 락 자동 해제 | Lua 스크립트, ZREMRANGEBYSCORE |
| **이벤트 발행** | 결제 완료, 좌석 판매 이벤트 발행 | Kafka 토픽, 비동기 처리 |
| **헬스체크** | DB, Redis, Kafka 상태 모니터링 | CompletableFuture 병렬 처리 |
| **이메일 알림** | 예약 완료, 환불 처리 이메일 발송 | Gmail SMTP, Spring Mail |

---

## 기술 스택

### 백엔드

#### 핵심 프레임워크
- **Spring Boot 3.5.13** - 스프링 부트 프레임워크
- **Java 21** - 최신 자바 버전
- **Spring Data JPA** - ORM 및 데이터 접근
- **Spring Security** - 인증 및 권한 관리

#### 데이터베이스 및 캐싱
- **MariaDB 11.4** - 메인 데이터베이스
- **Redis 7** - 분산 락킹, 세션 관리, 메시징
- **H2** - 테스트용 인메모리 DB

#### 메시징 및 실시간
- **Apache Kafka 3.7.0** - 이벤트 기반 아키텍처
- **WebSocket/STOMP** - 실시간 좌석 상태 동기화
- **Redis Pub/Sub** - 내부 서버 통신

#### 보안 및 인증
- **JWT (jjwt 0.11.5)** - 토큰 기반 인증
- **OAuth2** - 구글, 카카오 소셜 로그인
- **BCrypt** - 비밀번호 암호화

#### 유틸리티
- **QueryDSL 5.0.0** - 타입 안전한 쿼리 작성
- **Lombok** - 코드 생성
- **ModelMapper 3.1.0** - 객체 매핑
- **ZXing 3.5.4** - QR 코드 생성
- **Gson 2.10.1** - JSON 처리

#### 결제 연동
- **Toss Payments SDK** - 토스 결제
- **PortOne V2** - 포트원 결제 통합

#### 빌드 및 배포
- **Gradle 8.10** - 빌드 툴
- **Docker** - 컨테이너화
- **Nginx** - 리버스 프록시, 정적 파일 서빙

### 프론트엔드

#### 핵심 프레임워크
- **React 19.2.0** - UI 라이브러리
- **TypeScript 5.9.3** - 타입스크립트
- **Vite 7.3.1** - 빌드 툴

#### 상태 관리
- **Zustand 5.0.11** - 전역 상태 관리
- **React Hook Form 7.71.2** - 폼 관리

#### 라우팅
- **React Router DOM 7.13.1** - 클라이언트 사이드 라우팅

#### HTTP 및 웹소켓
- **Axios 1.13.6** - HTTP 클라이언트
- **@stomp/stompjs 7.3.0** - STOMP 프로토콜
- **sockjs-client 1.6.1** - 폴백 웹소켓

#### UI 컴포넌트
- **Tailwind CSS 3.4.19** - 스타일링
- **@heroicons/react 2.1.5** - 아이콘
- **lucide-react 0.577.0** - 추가 아이콘

#### 결제
- **@tosspayments/tosspayments-sdk 2.6.0** - 토스 결제 SDK

#### 테스트
- **Vitest 2.1.8** - 테스트 프레임워크
- **React Testing Library** - 리액트 테스트 유틸리티

---

## 시스템 아키텍처

### 전체 아키텍처 다이어그램

```
┌─────────────────────────────────────────────────────────────────┐
│                           Nginx (80/443)                        │
│                   SSL Termination, Reverse Proxy               │
└─────────────────────────┬───────────────────────────────────────┘
                          │
         ┌────────────────┴────────────────┐
         │                                 │
         ▼                                 ▼
┌─────────────────────┐          ┌─────────────────────┐
│   Spring Boot App   │          │   React Frontend    │
│   (Port 8080) ×2    │          │   (Static Files)    │
│   Load Balanced     │          │                     │
└──────────┬──────────┘          └─────────────────────┘
           │
    ┌──────┼──────┬──────┬──────┬──────┬──────┐
    │      │      │      │      │      │      │
    ▼      ▼      ▼      ▼      ▼      ▼      ▼
┌────────┐┌────────┐┌────────┐┌────────┐┌────────┐┌────────┐
│ MariaDB││ Redis  ││ Kafka  ││ PortOne││ Toss   ││ Gmail  │
│        ││        ││        ││        ││ Payments││ SMTP   │
└────────┘└────────┘└────────┘└────────┘└────────┘└────────┘
```

### 레이어드 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                    Interfaces Layer                        │
│  Controllers (REST, WebSocket), DTOs, Exception Handling    │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────┴─────────────────────────────────────┐
│                   Application Layer                         │
│  Application Services, Schedulers, Use Case Orchestration   │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────┴─────────────────────────────────────┐
│                    Domain Layer                             │
│  Domain Models, Domain Services, Repository Interfaces     │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────┴─────────────────────────────────────┐
│                 Infrastructure Layer                        │
│  JPA Repositories, Redis, Kafka, WebSocket, External APIs  │
└─────────────────────────────────────────────────────────────┘
```

### 실시간 좌석 락킹 아키텍처

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   User A    │         │   User B    │         │   User C    │
└──────┬──────┘         └──────┬──────┘         └──────┬──────┘
       │                      │                      │
       │                      │                      │
       ▼                      ▼                      ▼
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Frontend  │         │   Frontend  │         │   Frontend  │
│ (WebSocket) │         │ (WebSocket) │         │ (WebSocket) │
└──────┬──────┘         └──────┬──────┘         └──────┬──────┘
       │                      │                      │
       │                      │                      │
       └──────────────────────┼──────────────────────┘
                              │
       ┌──────────────────────┴──────────────────────┐
       │           WebSocket Broker (STOMP)           │
       └──────────────────────┬──────────────────────┘
                              │
       ┌──────────────────────┴──────────────────────┐
       │        SeatLockController (REST)             │
       └──────────────────────┬──────────────────────┘
                              │
       ┌──────────────────────┴──────────────────────┐
       │       MatchSeatLockService (Application)     │
       └──────────────────────┬──────────────────────┘
                              │
       ┌──────────────────────┴──────────────────────┐
       │     MatchSeatLockRedisRepository (Infra)     │
       │    Redis ZSet + Lua Scripts (Atomic Ops)     │
       └─────────────────────────────────────────────┘
```

### 이벤트 기반 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                    Event Flow Example                       │
└─────────────────────────────────────────────────────────────┘

Payment Completed
      │
      ▼
┌──────────────────────┐
│ ReservationService   │
│ .confirmPayment()    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Kafka Producer       │
│ PaymentSoldEvent     │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐       ┌──────────────────────┐
│ Kafka Topic          │──────▶│ Kafka Consumer       │
│ payment-sold-events  │       │ PaymentSoldEvent     │
└──────────────────────┘       │ .handleEvent()       │
                               └──────────┬───────────┘
                                          │
                                          ▼
                               ┌──────────────────────┐
                               │ WebSocket Broadcast  │
                               │ /topic/stadium/{id}  │
                               └──────────────────────┘
```

---

## 프로젝트 구조

### 백엔드 구조 (urmole/)

```
urmole/
├── src/main/java/com/team_tree/urmole/
│   ├── application/                    # 애플리케이션 계층
│   │   ├── scheduler/                  # 스케줄러 (예약 만료 정리)
│   │   └── service/                    # 애플리케이션 서비스
│   │       ├── auth/                   # OAuth, 토큰 관리
│   │       ├── payment/                # PG 연동 서비스
│   │       ├── seat/                   # 좌석 락킹 서비스
│   │       └── image/                  # 이미지 처리 서비스
│   │
│   ├── domain/                         # 도메인 계층 (DDD)
│   │   ├── auth/                       # 인증 도메인
│   │   ├── match/                      # 매치/경기 도메인
│   │   ├── payment/                    # 결제 도메인
│   │   ├── reservation/                # 예약 도메인
│   │   ├── seat/                       # 좌석 도메인
│   │   ├── stadium/                    # 경기장 도메인
│   │   ├── team/                       # 팀 도메인
│   │   ├── ticket/                     # 티켓 도메인
│   │   └── user/                       # 사용자 도메인
│   │
│   ├── global/                         # 글로벌 컴포넌트
│   │   ├── common/                     # 공통 유틸리티
│   │   ├── config/                     # 설정 (Security, Redis, Kafka)
│   │   └── error/                      # 에러 처리
│   │
│   ├── infrastructure/                 # 인프라 계층
│   │   ├── messaging/                  # Kafka 연동
│   │   ├── persistence/                # JPA 리포지토리
│   │   ├── redis/                      # Redis 연동
│   │   ├── websocket/                  # WebSocket 설정
│   │   └── external/                   # 외부 API 연동
│   │
│   └── interfaces/                     # 인터페이스 계층
│       ├── rest/                       # REST 컨트롤러
│       ├── websocket/                  # WebSocket 컨트롤러
│       └── dto/                        # DTO (Request/Response)
│
├── src/main/resources/
│   ├── db/init/                        # DB 초기화 SQL (9개 파일)
│   ├── application.properties          # 메인 설정
│   ├── application-dev.properties      # 개발 환경
│   └── application-prod.properties     # 운영 환경
│
├── Dockerfile                          # 백엔드 Dockerfile
├── docker-compose.yml                  # 전체 서비스 오케스트레이션
├── build.gradle                        # Gradle 빌드 설정
└── .env.example                        # 환경변수 템플릿
```

### 프론트엔드 구조 (main_view/)

```
main_view/
├── src/
│   ├── apis/                           # API 클라이언트 모듈
│   │   ├── axios.js                    # HTTP 클라이언트 설정
│   │   ├── auth.js                     # 인증 API
│   │   ├── reservation.js              # 예약 API
│   │   ├── seat.js                     # 좌석 API
│   │   ├── schedule.js                 # 스케줄 API
│   │   ├── payment.js                  # 결제 API
│   │   └── ticket.js                   # 티켓 API
│   │
│   ├── components/                     # 리액트 컴포넌트
│   │   ├── admins/                     # 관리자 컴포넌트
│   │   ├── auth/                       # 인증 컴포넌트
│   │   ├── user/                       # 사용자 컴포넌트
│   │   └── common/                     # 공통 컴포넌트
│   │
│   ├── pages/                          # 페이지 컴포넌트
│   │   ├── admin/                      # 관리자 페이지
│   │   ├── auth/                       # 인증 페이지
│   │   └── user/                       # 사용자 페이지
│   │
│   ├── router/                         # 라우팅 설정
│   │   ├── admin/                      # 관리자 라우트
│   │   ├── public/                     # 공개 라우트
│   │   └── user/                       # 사용자 라우트
│   │
│   ├── services/                       # 비즈니스 로직 서비스
│   │   └── websocket/                  # WebSocket 서비스
│   │       └── seatLockService.ts      # 좌석 락 서비스
│   │
│   ├── store/                          # Zustand 상태 관리
│   │   ├── login/                      # 로그인 상태
│   │   ├── reservation/                # 예약 상태
│   │   ├── seatManager/                # 좌석 관리 상태
│   │   ├── schedule/                   # 스케줄 상태
│   │   └── dto/                        # 도메인 DTO 타입
│   │
│   ├── theme/                          # 테마 설정
│   ├── utils/                          # 유틸리티 함수
│   ├── App.tsx                         # 루트 컴포넌트
│   └── main.tsx                        # 엔트리 포인트
│
├── package.json                        # npm 의존성
├── vite.config.ts                      # Vite 설정
├── tailwind.config.js                  # Tailwind 설정
├── tsconfig.json                       # TypeScript 설정
└── Dockerfile                          # 프론트엔드 Dockerfile
```

---

## 도메인 모델

### 핵심 도메인 관계도

```
┌───────────────────────────────────────────────────────────────┐
│                         User Domain                           │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ User {                                                   │  │
│  │   id, email, name, phone, status                        │  │
│  │   status: ACTIVE, WITHDRAWN, DORMANT                    │  │
│  │ }                                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────┘
                            │ 1
                            │
                            │ N
┌───────────────────────────────────────────────────────────────┐
│                     Reservation Domain                        │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Reservation {                                            │  │
│  │   id, totalAmount, status, expiresAt, reservationCode   │  │
│  │   status: pending, paid, cancelled, expired, refunded   │  │
│  │ }                                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────┘
                            │ 1
                            │
                            │ N
┌───────────────────────────────────────────────────────────────┐
│                       Ticket Domain                           │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Ticket {                                                 │  │
│  │   id, scheduleSeatId, verifyToken, sectionName          │  │
│  │   rowName, seatNumber, price                             │  │
│  │ }                                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────┘

                            MatchSchedule Domain
┌───────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ MatchSchedule {                                          │  │
│  │   id, matchDate, title, status                          │  │
│  │   status: playBefore, playing, endPlaying, cancel       │  │
│  │ }                                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
│                            │ 1                               │
│                            │                                 │
│                            │ N                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ ScheduleSeat {                                           │  │
│  │   id, matchSchedule, seat, user, reservation            │  │
│  │ }                                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
│                            │                                 │
│                            │ N                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Seat {                                                   │  │
│  │   id, rowName, seatNumber, colX, rowY                   │  │
│  │   status: available, locked, selected, reserved         │  │
│  │   type: regular, aisle, pillar, entrance                │  │
│  │ }                                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
│                            │                                 │
│                            │ 1                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ SeatSection {                                            │  │
│  │   id, name, properName, priceMultiplier, capacity       │  │
│  │   floor, color                                           │  │
│  │ }                                                        │  │
│  └─────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────┘
```

### 상태 전이 다이어그램

#### 예약 상태 전이

```
        [결제 완료]
            │
            ▼
    pending ─────────────▶ paid
    │                        │
    │ [만료/타이머]          │ [환불 요청]
    │                        │
    ▼                        ▼
    expired                refunded
    │
    │ [취소 요청]
    │
    ▼
    cancelled

    [결제 실패] → failed
```

#### 좌석 상태 전이

```
    available
        │
        │ [사용자 선택]
        │
        ▼
    locked ─────────────▶ reserved
    │                        │
    │ [다른 사용자 선택]    │ [입장 처리]
    │                        │
    ▼                        ▼
    selected               reserved
```

### 비즈니스 규칙

**예약 규칙**
- **BR-R-01**: 예약 코드는 8자리 영숫자 (O, I, 0, 1 제외)
- **BR-R-02**: 결제 타이머는 10분
- **BR-R-03**: 사용자당 경기당 최대 4석 예약 가능
- **BR-R-04**: 만료 정리 작업은 1분마다 실행
- **BR-R-05**: PENDING 상태만 취소 가능

**좌석 락킹 규칙**
- **BR-S-01**: 락 만료 시간은 60초
- **BR-S-02**: 사용자당 경기당 최대 4석 락 가능
- **BR-S-03**: 낙관적 락 충돌 시 재시도 3회
- **BR-S-04**: 만료 락 정리는 30초마다 실행
- **BR-S-05**: 인기도 = (최근 선택 수 / 총 좌석 수) × 100

**결제 규칙**
- **BR-PAY-01**: 결제 타이머는 10분
- **BR-PAY-02**: paymentKey + paymentId로 중복 결제 방지
- **BR-PAY-03**: prepare/confirm 금액 검증
- **BR-PAY-04**: 환불 가능 시간은 경기 1일 전까지
- **BR-PAY-05**: HMAC-SHA256 서명 검증

---

## API 문서

### 인증 API

| 엔드포인트 | 메서드 | 설명 | 인증 |
|------------|--------|------|------|
| `/api/users/register` | POST | 회원가입 | 공개 |
| `/api/users/login` | POST | 로그인 | 공개 |
| `/api/users/logout` | POST | 로그아웃 | 필수 |
| `/api/users/me` | GET | 현재 사용자 정보 | 필수 |
| `/api/auth/verify/{impUid}` | GET | 휴대폰 인증 | 공개 |
| `/api/users/oauth/google` | POST | 구글 로그인 | 공개 |
| `/api/users/oauth/kakao` | POST | 카카오 로그인 | 공개 |

### 경기/스케줄 API

| 엔드포인트 | 메서드 | 설명 | 인증 |
|------------|--------|------|------|
| `/api/matches/schedules/upcoming-days` | GET | 다가오는 경기 목록 | 공개 |
| `/api/matches/schedules/by-month` | GET | 월별 스케줄 조회 | 공개 |
| `/api/matches/schedules/{id}` | GET | 스케줄 상세 조회 | 공개 |
| `/api/matches/schedules` | POST | 스케줄 생성 | ADMIN |
| `/api/matches/schedules/{id}` | PUT | 스케줄 수정 | ADMIN |
| `/api/matches/schedules/{id}` | DELETE | 스케줄 삭제 | ADMIN |

### 좌석 API

| 엔드포인트 | 메서드 | 설명 | 인증 |
|------------|--------|------|------|
| `/api/seats/section/{sectionId}` | GET | 구역별 좌석 목록 | 공개 |
| `/api/seats/section/{sectionId}/grid` | GET | 그리드 형태 좌석 조회 | 공개 |
| `/api/seats/lock` | POST | 좌석 락킹 | 필수 |
| `/api/seats/lock` | DELETE | 좌석 락 해제 | 필수 |
| `/api/seats/lock/batch` | DELETE | 일괄 락 해제 | 필수 |
| `/api/seats/lock/{scheduleId}/{sectionId}` | GET | 락된 좌석 조회 | 필수 |

### 예약 API

| 엔드포인트 | 메서드 | 설명 | 인증 |
|------------|--------|------|------|
| `/api/reservations/create` | POST | 예약 생성 | 필수 |
| `/api/reservations/{id}/confirm` | POST | 결제 확정 | 필수 |
| `/api/reservations/confirm-by-code` | POST | 코드로 결제 확정 | 필수 |
| `/api/reservations/{id}/cancel` | POST | 예약 취소 | 필수 |
| `/api/reservations/{id}` | GET | 예약 상세 조회 | 필수 |
| `/api/reservations/my` | GET | 내 예약 목록 | 필수 |
| `/api/reservations/admin/all` | GET | 전체 예약 목록 | ADMIN |

### 결제 API

| 엔드포인트 | 메서드 | 설명 | 인증 |
|------------|--------|------|------|
| `/api/payments/{merchantUid}` | GET | 결제 정보 조회 | 필수 |
| `/api/payments/update-status` | POST | 결제 상태 업데이트 | 필수 |
| `/api/payments/{reservationId}/refund` | POST | 결제 환불 | ADMIN |

### 티켓 API

| 엔드포인트 | 메서드 | 설명 | 인증 |
|------------|--------|------|------|
| `/api/tickets/{reservationId}` | GET | 예약 티켓 조회 | 필수 |
| `/api/tickets/{ticketId}/verify` | POST | 티켓 검증 | 관리자 |

### WebSocket 엔드포인트

| 엔드포인트 | 타입 | 설명 |
|------------|------|------|
| `/ws` | STOMP | WebSocket 연결 |
| `/topic/stadium/{scheduleId}/section/{sectionId}` | 구독 | 섹션별 좌석 상태 구독 |
| `/topic/user/{userId}` | 구독 | 사용자별 알림 구독 |
| `/app/seats/lock` | 송신 | 좌석 락 요청 |
| `/app/seats/unlock` | 송신 | 좌석 락 해제 요청 |

### 에러 응답 형식

```json
{
  "status": 400,
  "message": "이미 예약된 좌석입니다.",
  "errorCode": "SEAT_ALREADY_RESERVED",
  "timestamp": "2024-05-21T10:30:45"
}
```

---

## 데이터베이스 설계

### ERD 개요

```
┌──────────────┐
│    users     │
├──────────────┤
│ id (PK)      │
│ email        │
│ name         │
│ password     │
│ phone        │
│ status       │
└──────────────┘
       │
       │ 1
       │
       │ N
┌──────────────┐
│ reservations │
├──────────────┤
│ id (PK)      │
│ user_id (FK) │
│ schedule_id  │
│ status       │
│ total_amount │
│ expires_at   │
│ reservation_ │
│   code       │
└──────────────┘

┌──────────────┐
│ matches      │
├──────────────┤
│ id (PK)      │
│ home_team_id │
│ away_team_id │
│ stadium_id   │
└──────────────┘

┌──────────────┐
│ match_       │
│ schedules    │
├──────────────┤
│ id (PK)      │
│ match_id (FK)│
│ match_date   │
│ status       │
└──────────────┘
       │
       │ 1
       │
       │ N
┌──────────────┐
│ schedule_    │
│ seats        │
├──────────────┤
│ id (PK)      │
│ schedule_id  │
│ seat_id (FK) │
│ user_id      │
│ reservation_ │
│   id (FK)    │
└──────────────┘

┌──────────────┐
│ seats        │
├──────────────┤
│ id (PK)      │
│ section_id   │
│ row_name     │
│ col_x        │
│ row_y        │
└──────────────┘

┌──────────────┐
│ seat_        │
│ sections     │
├──────────────┤
│ id (PK)      │
│ stadium_id   │
│ name         │
│ price        │
│ capacity     │
└──────────────┘
```

### 주요 테이블 설명

| 테이블 | 설명 | 주요 컬럼 |
|--------|------|-----------|
| `users` | 사용자 정보 | id, email, name, phone, status |
| `matches` | 경기 정보 | id, home_team_id, away_team_id, stadium_id |
| `match_schedules` | 경기 일정 | id, match_id, match_date, status |
| `stadiums` | 경기장 정보 | id, name, address |
| `teams` | 팀 정보 | id, name, foundation_date |
| `stadium_teams` | 경기장-팀 연결 | stadium_id, team_id, priority |
| `seat_sections` | 좌석 구역 | id, stadium_id, name, price, capacity |
| `seats` | 좌석 정보 | id, section_id, row_name, col_x, row_y |
| `schedule_seats` | 경기별 좌석 | id, schedule_id, seat_id, user_id, reservation_id |
| `reservations` | 예약 정보 | id, user_id, schedule_id, status, total_amount |
| `payments` | 결제 정보 | id, reservation_id, amount, status, payment_code |
| `tickets` | 티켓 정보 | id, schedule_seat_id, verify_token |
| `refunds` | 환불 정보 | id, payment_id, amount, status |

### 색인 전략

```sql
-- 사용자
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);

-- 예약
CREATE INDEX idx_reservations_user_id ON reservations(user_id);
CREATE INDEX idx_reservations_schedule_id ON reservations(schedule_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_expires_at ON reservations(expires_at);

-- 스케줄 좌석
CREATE INDEX idx_schedule_seats_schedule_id ON schedule_seats(schedule_id);
CREATE INDEX idx_schedule_seats_seat_id ON schedule_seats(seat_id);
CREATE INDEX idx_schedule_seats_user_id ON schedule_seats(user_id);
CREATE INDEX idx_schedule_seats_reservation_id ON schedule_seats(reservation_id);

-- 결제
CREATE INDEX idx_payments_reservation_id ON payments(reservation_id);
CREATE INDEX idx_payments_merchant_uid ON payments(merchant_uid);
```

---

## 인프라 및 배포

### Docker Compose 구성

```yaml
# 주요 서비스
services:
  app1:           # Spring Boot 인스턴스 1
    image: urmole:latest
    ports: ["8080:8080"]

  app2:           # Spring Boot 인스턴스 2
    image: urmole:latest
    ports: ["8081:8080"]

  mariadb:        # 데이터베이스
    image: mariadb:11.4
    volumes: ["mariadb-data:/var/lib/mysql"]

  redis:          # 캐싱 및 락킹
    image: redis:7-alpine
    volumes: ["redis-data:/data"]

  kafka:          # 메시지 브로커
    image: confluentinc/cp-kafka:7.7.0
    volumes: ["kafka-data:/var/lib/kafka/data"]

  zookeeper:      # Kafka 의존성
    image: confluentinc/cp-zookeeper:7.7.0

  nginx:          # 리버스 프록스
    image: nginx:alpine
    ports: ["80:80", "443:443"]
```

### 배포 절차

#### 1. 환경 설정

```bash
# 환경변수 파일 복사
cp .env.example .env

# 필요한 값 수정 (DB 비밀번호, JWT 키 등)
vi .env
```

#### 2. 데이터베이스 초기화

```bash
# Docker 컨테이너 시작
docker-compose up -d mariadb redis kafka zookeeper

# 데이터베이스 스키마 초기화
# (application.properties에서 자동 실행됨)
```

#### 3. 애플리케이션 빌드

```bash
# 백엔드 빌드
cd urmole
./gradlew clean build

# 프론트엔드 빌드
cd main_view
npm install
npm run build
```

#### 4. Docker 이미지 빌드

```bash
# 전체 서비스 빌드 및 시작
docker-compose build
docker-compose up -d
```

#### 5. SSL 인증서 설정 (운영 환경)

```bash
# Let's Encrypt 인증서 발급
docker-compose up -d certbot

# 인증서 갱신 (Cron)
0 0 * * * /path/to/renew-cert.sh
```

### 환경변수 설정

#### 필수 환경변수

```bash
# 데이터베이스
DB_URL=jdbc:mariadb://mariadb:3306/kdreservation
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=kdreservation

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# Kafka
KAFKA_BOOTSTRAP_SERVERS=kafka:9092

# JWT
JWT_SECRET=your_jwt_secret_key_min_256_bits
JWT_ACCESS_TOKEN_EXPIRATION=3600000
JWT_REFRESH_TOKEN_EXPIRATION=1209600000

# 결제
TOSS_CLIENT_KEY=your_toss_client_key
TOSS_SECRET_KEY=your_toss_secret_key
PORTONE_V2_SECRET=your_portone_secret

# OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
KAKAO_CLIENT_ID=your_kakao_client_id
KAKAO_CLIENT_SECRET=your_kakao_client_secret

# 이메일
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password

# 애플리케이션
app.frontend.url=https://your-domain.com
com.team_tree.base.url=https://your-api-domain.com
app.cookie.secure=true
```

### 모니터링 및 로깅

#### 헬스체크 엔드포인트

```bash
# 시스템 상태 확인
curl http://localhost:8080/api/admin/dash/health

# 응답 예시
{
  "status": "UP",
  "services": [
    {"name": "database", "status": "UP", "latency": 15},
    {"name": "redis", "status": "UP", "latency": 5},
    {"name": "kafka", "status": "UP", "latency": 20}
  ],
  "timestamp": "2024-05-21T10:30:00"
}
```

#### 로깅 구성

```properties
# application-dev.properties
logging.level.com.team_tree.urmole=DEBUG
logging.level.org.springframework.web=INFO

# application-prod.properties
logging.level.com.team_tree.urmole=INFO
logging.level.org.springframework.web=WARN
logging.file.name=/var/log/urmole/application.log
logging.logback.rollingpolicy.max-file-size=10MB
logging.logback.rollingpolicy.max-history=30
```

---

## 개발 가이드

### 로컬 개발 환경 설정

#### 전제 조건

- Java 21+
- Node.js 18+
- Docker & Docker Compose
- Gradle 8.x

#### 백엔드 개발 환경

```bash
# 1. 프로젝트 클론
git clone https://github.com/your-repo/KDReservation.git
cd KDReservation/urmole

# 2. 환경변수 설정
cp .env.example .env
# .env 파일에 필요한 값 입력

# 3. 의존성 서비스 시작
docker-compose up -d mariadb redis kafka zookeeper

# 4. 애플리케이션 실행
./gradlew bootRun

# 또는 IDE에서 UrmoleApplication.java 실행
```

#### 프론트엔드 개발 환경

```bash
# 1. 프로젝트 이동
cd main_view

# 2. 의존성 설치
npm install

# 3. 개발 서버 시작
npm run dev

# 브라우저에서 http://localhost:5173 접속
```

### 테스트 실행

#### 백엔드 테스트

```bash
# 전체 테스트 실행
cd urmole
./gradlew test

# 특정 테스트 클래스 실행
./gradlew test --tests ReservationServiceTest

# 테스트 리포트 확인
open build/reports/tests/test/index.html
```

#### 프론트엔드 테스트

```bash
cd main_view

# 테스트 실행
npm run test

# 테스트 커버리지
npm run test:coverage
```

### 코드 스타일

#### 백엔드 (Java)

```java
// 패키지 구조: Domain-Driven Design
package com.team_tree.urmole.domain.reservation.service;

// 네이밍 규칙
public class ReservationServiceImpl implements ReservationService {
    // 상수: UPPER_SNAKE_CASE
    private static final int PAYMENT_TIMEOUT_MINUTES = 10;

    // 필드: camelCase
    private final ReservationRepository reservationRepository;

    // 메서드: camelCase, 동사로 시작
    public Reservation createReservation(ReservationRequestDTO request) {
        // 비즈니스 로직
    }
}

// 예외 처리
try {
    // 비즈니스 로직
} catch (BusinessException e) {
    log.error("예약 생성 실패: {}", e.getMessage());
    throw ReservationRuntimeException.CREATION_FAILED();
}
```

#### 프론트엔드 (TypeScript)

```typescript
// 컴포넌트 구조: 기능 기반
export const SeatGrid = () => {
  // 훅 순서: state → ref → effect
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const wsRef = useRef<Stomp.Client | null>(null);

  // 이펙트: 의존성 배열 명시
  useEffect(() => {
    // WebSocket 연결
    return () => {
      // 정리 로직
    };
  }, [scheduleId]);

  // 핸들러: handle{Action}
  const handleSeatClick = (seatId: number) => {
    // 좌석 선택 로직
  };

  return <div>{/* JSX */}</div>;
};

// API 모듈: axios 인스턴스 사용
export const reservationApi = {
  create: (data: ReservationRequest) => api.post('/reservations/create', data),
  confirm: (id: number, data: ConfirmRequest) =>
    api.post(`/reservations/${id}/confirm`, data),
};
```

### 디버깅

#### 백엔드 디버깅

```bash
# 원격 디버깅 모드로 실행
./gradlew bootRun --args='--agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005'

# IntelliJ IDEA에서 Remote Debug Configuration 설정
# Host: localhost, Port: 5005
```

#### 프론트엔드 디버깅

```bash
# 개발 서버는 이미 소스맵 지원
# Chrome DevTools 사용

# React DevTools 설치
# https://chrome.google.com/webstore/detail/react-developer-tools
```

### 일반적인 문제 해결

#### 문제: 좌석 락 충돌

```bash
# Redis 락 확인
redis-cli
> KEYS match:*:seat:locks
> ZRANGE match:1:section:2:seat:locks 0 -1 WITHSCORES

# 락 강제 해제
> ZREM match:1:section:2:seat:locks "seat:123:user:456"
```

#### 문제: WebSocket 연결 실패

```bash
# 연결 확인
wscat -c ws://localhost:8080/ws

# STOMP 메시지 테스트
wscat -c ws://localhost:8080/ws
> CONNECT
> SUBSCRIBE /topic/stadium/1/section/2
```

#### 문제: Kafka 메시지 누락

```bash
# Kafka UI 접속
open http://localhost:8080

# 토픽 확인 및 메시지 검사
# Topics: payment-sold-events, seat-lock-events
```

---

## 운영 가이드

### 성능 튜닝

#### 데이터베이스

```properties
# connection pool 설정
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.idle-timeout=30000
spring.datasource.hikari.connection-timeout=20000

# JPA 설정
spring.jpa.properties.hibernate.jdbc.batch_size=50
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true
```

#### Redis

```properties
# 커넥션 풀 설정
spring.data.redis.lettuce.pool.max-active=20
spring.data.redis.lettuce.pool.max-idle=10
spring.data.redis.lettuce.pool.min-idle=5
spring.data.redis.lettuce.pool.max-wait=-1ms
```

#### Kafka

```properties
# 프로듀서 설정
spring.kafka.producer.acks=all
spring.kafka.producer.retries=3
spring.kafka.producer.compression-type=snappy

# 컨슈머 설정
spring.kafka.consumer.enable-auto-commit=false
spring.kafka.consumer.max-poll-records=100
```

### 백업 및 복구

#### 데이터베이스 백업

```bash
# MariaDB 백업
docker exec mariadb mysqldump -u root -p kdreservation > backup_$(date +%Y%m%d).sql

# 복구
docker exec -i mariadb mysql -u root -p kdreservation < backup_20240521.sql
```

#### Redis 백업

```bash
# Redis RDB 파일 백업
docker exec redis redis-cli BGSAVE
docker cp redis:/data/dump.rdb ./redis_backup_$(date +%Y%m%d).rdb
```

### 모니터링

#### 시스템 모니터링

```bash
# 컨테이너 상태
docker-compose ps

# 리소스 사용량
docker stats

# 로그 확인
docker-compose logs -f app1
docker-compose logs -f app2
```

#### 애플리케이션 모니터링

```bash
# 액추에이터 엔드포인트
curl http://localhost:8080/actuator/health
curl http://localhost:8080/actuator/metrics
curl http://localhost:8080/actuator/metrics/jvm.memory.used
```

### 문제 대응 절차

#### 고부하 상황

1. **모니터링**: 서버 CPU/메모리 사용량 확인
2. **스케일 아웃**: Docker Compose로 앱 인스턴스 추가
3. **DB 튜닝**: 커넥션 풀 크기 증가
4. **Redis 튜닝**: 락 만료 시간 조정

#### 좌석 락 지연

1. **Redis 모니터링**: Redis 지연 시간 확인
2. **Lua 스크립트 최적화**: 네트워크 왕복 최소화
3. **커넥션 풀 조정**: Redis 커넥션 풀 증가

#### Kafka 메시지 누락

1. **컨슈머 확인**: 컨슈머 그룹 상태 확인
2. **오프셋 리셋**: 필요시 컨슈머 오프셋 리셋
3. **프로듀서 재시도**: 프로듀서 재시도 횟수 증가

### 보안 강화

#### JWT 토큰 관리

```properties
# 강력한 시크릿 키 사용 (최소 256비트)
JWT_SECRET=your-very-long-random-secret-key-at-least-256-bits-long

# 짧은 액세스 토큰 만료 (1시간)
JWT_ACCESS_TOKEN_EXPIRATION=3600000

# 리프레시 토큰 만료 (2주)
JWT_REFRESH_TOKEN_EXPIRATION=1209600000
```

#### 결제 보안

```java
// 결제 금액 검증
if (actualAmount != expectedAmount) {
    log.error("결제 금액 불일치 - 기대: {}, 실제: {}", expectedAmount, actualAmount);
    throw new RuntimeException("결제 금액이 일치하지 않습니다.");
}

// 중복 결제 방지
if (paymentRepository.existsByPaymentKeyAndStatus(paymentKey, PaymentStatus.COMPLETED)) {
    throw new RuntimeException("이미 완료된 결제입니다.");
}
```

#### 쿠키 보안

```properties
# 보안 쿠키 설정
app.cookie.secure=true
app.cookie.http-only=true
app.cookie.same-site=strict
app.cookie.domain=your-domain.com
```

---

## 문서

- [기능 명세서](functional-specs/README.md)
- [기술 명세서](functional-specs/technical-specs.md)
- [시스템 아키텍처](docs/app-plans/06-SystemArchitecture.md)
- [API 명세서](docs/app-plans/08-API-Specification.md)
- [운영 매뉴얼](docs/app-plans/10-OperationsManual.md)
- [Kafka 가이드](docs/library/2026-02-24-kafka-guide.md)
- [Redis 가이드](docs/library/redis/README.md)
- [WebSocket 가이드](docs/library/websocket/README.md)

---

## 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

---

## 기여

이 프로젝트에 기여하고 싶으시다면 Pull Request를 제출해 주세요.

1. Fork the repository
2. Feature branch 생성 (`git checkout -b feature/AmazingFeature`)
3. Commit 변경사항 (`git commit -m 'Add some AmazingFeature'`)
4. Branch에 Push (`git push origin feature/AmazingFeature`)
5. Pull Request 열기

---

## 연락처

프로젝트에 대한 문의나 제안이 있으시다면 GitHub Issues를 이용해 주세요.

---

## 감사의 말씀

- Spring Boot Team
- React Team
- 사용해주시는 모든 분들

---

**마지막 업데이트**: 2024-05-21
**버전**: 1.0.0