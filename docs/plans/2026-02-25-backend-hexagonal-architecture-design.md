# 백엔드 헥사고날 아키텍처 설계 문서

## 개요

대규모 공연장(스포츠 경기장, 콘서트 홀 등)을 위한 실시간 좌석 예약 시스템의 백엔드 헥사고날 아키텍처 설계 문서입니다.

**버전**: v1
**작성일**: 2026-02-25
**아키텍처**: 헥사고날 (Hexagonal Architecture)
**기술 스택**: Spring Boot 3.x, MariaDB, Redis 7+, Kafka/RabbitMQ

---

## 1. 전체 폴더 구조

```
urmole/src/main/java/com/team_tree/urmole/
│
├── UrmoleApplication.java          # 메인 애플리케이션
│
├── application/                     # 애플리케이션 계층 (유스케이스 조율)
│   ├── service/                    # 애플리케이션 서비스
│   ├── dto/                        # 애플리케이션 DTO
│   └── facade/                     # 트랜잭션 퍼사드 (복합 유스케이스)
│
├── domain/                         # 도메인 계층 (순수 비즈니스 로직)
│   ├── user/                       # 회원 도메인
│   ├── performance/                # 공연 도메인
│   ├── seat/                       # 좌석 도메인
│   ├── reservation/                # 예약 도메인
│   ├── payment/                    # 결제 도메인
│   ├── ticket/                     # 티켓 도메인
│   └── notification/               # 알림 도메인
│
├── infrastructure/                 # 인프라 계층 (외부 연동)
│   ├── persistence/                # JPA (DB)
│   ├── redis/                      # Redis (락, 캐시)
│   ├── messaging/                  # Kafka/RabbitMQ
│   ├── websocket/                  # WebSocket
│   └── external/                   # 외부 API (PG사, 알림)
│
├── interfaces/                     # 인터페이스 계층 (REST/WebSocket)
│   ├── rest/                       # REST Controller
│   ├── websocket/                  # WebSocket Controller
│   └── dto/                        # API DTO
│
└── global/                         # 전역 설정
    ├── config/                     # 설정 클래스
    ├── error/                      # 에러 처리
    ├── common/                     # 공통 클래스
    └── scheduler/                  # 스케줄러 (백그라운드 작업)
```

---

## 2. Domain 계층 상세 구조

### 2.1 user/ - 회원 도메인

```
domain/user/
├── model/
│   ├── User.java                   # 엔티티
│   ├── RefreshToken.java           # 엔티티
│   ├── UserFavorite.java           # 엔티티
│   ├── Email.java                  # 값 객체
│   ├── Password.java               # 값 객체
│   └── Phone.java                  # 값 객체
├── repository/
│   ├── UserRepository.java         # 인터페이스
│   ├── RefreshTokenRepository.java
│   └── UserFavoriteRepository.java
├── service/
│   ├── UserDomainService.java      # 도메인 서비스
│   └── PhoneVerificationService.java
├── exception/
│   ├── DuplicateEmailException.java
│   └── PasswordPolicyViolationException.java
└── specification/
    └── EmailSpecification.java     # 이메일 중복 체크 등
```

### 2.2 performance/ - 공연 도메인

```
domain/performance/
├── model/
│   ├── Performance.java            # 엔티티
│   ├── Schedule.java               # 엔티티
│   ├── Venue.java                  # 엔티티
│   ├── SeatSection.java            # 엔티티
│   ├── RefundPolicy.java           # 엔티티
│   ├── Category.java               # enum (MUSICAL, CONCERT, SPORTS)
│   └── PopularityScore.java        # 값 객체
├── repository/
│   ├── PerformanceRepository.java
│   ├── ScheduleRepository.java
│   ├── VenueRepository.java
│   ├── SeatSectionRepository.java
│   └── RefundPolicyRepository.java
├── service/
│   └── PerformanceDomainService.java
└── exception/
    └── PerformanceNotFoundException.java
```

### 2.3 seat/ - 좌석 도메인 (핵심: 동시성 제어)

```
domain/seat/
├── model/
│   ├── Seat.java                   # 엔티티
│   ├── SeatStatus.java             # enum (AVAILABLE, LOCKED, SOLD)
│   ├── SeatLock.java               # 값 객체 (락 정보)
│   └── SeatPosition.java           # 값 객체 (행, 열)
├── repository/
│   └── SeatRepository.java
├── service/
│   ├── SeatLockService.java        # 좌석 잠금/해제 로직
│   ├── SeatConcurrencyService.java # 낙관적 락 로직
│   └── PopularityService.java      # 인기도 계산
├── exception/
│   ├── SeatAlreadyLockedException.java
│   ├── SeatLockOwnerMismatchException.java
│   └── ReservationLimitExceededException.java
└── specification/
    └── ReservationLimitSpecification.java # 1인당 4매 제한
```

### 2.4 reservation/ - 예약 도메인

```
domain/reservation/
├── model/
│   ├── Reservation.java            # 엔티티
│   ├── ReservationSeat.java        # 엔티티 (중간 테이블)
│   ├── ReservationStatus.java      # enum (PENDING, PAID, CANCELLED, EXPIRED)
│   ├── ReservationCode.java        # 값 객체 (8자리 코드)
│   └── ReservationTimer.java       # 값 객체 (10분 타이머)
├── repository/
│   └── ReservationRepository.java
├── service/
│   ├── ReservationService.java
│   └── ReservationCodeGenerator.java # 예약 코드 생성
├── exception/
│   ├── ReservationNotFoundException.java
│   ├── ReservationExpiredException.java
│   └── ReservationAlreadyPaidException.java
└── event/
    └── ReservationCreatedEvent.java # 도메인 이벤트
```

### 2.5 payment/ - 결제 도메인

```
domain/payment/
├── model/
│   ├── Payment.java                # 엔티티
│   ├── Refund.java                 # 엔티티
│   ├── PaymentMethod.java          # 엔티티
│   ├── PaymentStatus.java          # enum (PREPARING, PAID, REFUNDED, FAILED)
│   ├── PaymentProvider.java        # enum (KAKAOPAY, NAVERPAY...)
│   ├── RefundStatus.java           # enum
│   ├── PaymentKey.java             # 값 객체
│   └── RefundPolicy.java           # 값 객체
├── repository/
│   ├── PaymentRepository.java
│   ├── RefundRepository.java
│   └── PaymentMethodRepository.java
├── service/
│   ├── PaymentDomainService.java
│   ├── RefundCalculationService.java
│   └── PaymentVerificationService.java
├── exception/
│   ├── PaymentFailedException.java
│   ├── RefundNotAllowedException.java
│   └── PaymentAmountMismatchException.java
└── policy/
    └── RefundPolicy.java           # 환불 규정 인터페이스
```

### 2.6 ticket/ - 티켓 도메인

```
domain/ticket/
├── model/
│   ├── Ticket.java                 # 엔티티 (또는 Reservation에 컬럼 추가)
│   ├── QrPayload.java              # 값 객체
│   ├── QrSignature.java            # 값 객체
│   └── EntryStatus.java            # enum
├── service/
│   ├── TicketIssuanceService.java  # QR 생성
│   ├── TicketVerificationService.java # QR 검증
│   └── QrEncryptionService.java
├── exception/
│   ├── InvalidTicketException.java
│   ├── AlreadyEnteredException.java
│   └── TamperedTicketException.java
└── policy/
    └── TicketValidityPolicy.java
```

### 2.7 notification/ - 알림 도메인

```
domain/notification/
├── model/
│   ├── Notification.java           # 엔티티
│   ├── NotificationType.java       # enum
│   ├── NotificationChannel.java    # enum (EMAIL, PUSH)
│   ├── NotificationStatus.java     # enum
│   └── NotificationTemplate.java   # 값 객체
├── repository/
│   └── NotificationRepository.java
├── service/
│   ├── NotificationService.java
│   ├── EmailTemplateService.java
│   └── PushNotificationService.java
└── exception/
    └── NotificationSendFailedException.java
```

---

## 3. Infrastructure 계층 상세 구조

### 3.1 persistence/ - JPA (DB) 구현

```
infrastructure/persistence/
├── entity/                         # @Entity 구현 (domain.model 참조)
│   ├── UserEntity.java
│   ├── PerformanceEntity.java
│   ├── ScheduleEntity.java
│   ├── SeatEntity.java
│   ├── ReservationEntity.java
│   ├── PaymentEntity.java
│   └── NotificationEntity.java
├── repository/                     # domain.repository 인터페이스 구현
│   ├── UserRepositoryImpl.java
│   ├── PerformanceRepositoryImpl.java
│   ├── SeatRepositoryImpl.java
│   ├── ReservationRepositoryImpl.java
│   └── ...
└── config/
    ├── JpaConfig.java
    └── QueryDslConfig.java
```

### 3.2 redis/ - Redis 구현 (락, 캐시)

```
infrastructure/redis/
├── config/
│   └── RedisConfig.java
├── lock/                           # 분산 락
│   ├── RedisLockService.java
│   ├── SeatLockManager.java
│   └── RedisKeyGenerator.java
├── cache/                          # 캐시
│   ├── SeatStatusCache.java
│   ├── PopularSectionsCache.java
│   └── ScheduleAvailableSeatsCache.java
└── repository/
    ├── RedisSeatLockRepository.java
    ├── RedisUserReservationCountRepository.java # 1인당 예약 수량
    └── RedisPopularityRepository.java
```

### 3.3 messaging/ - Kafka/RabbitMQ 구현

```
infrastructure/messaging/
├── config/
│   ├── KafkaConfig.java
│   └── RabbitMQConfig.java
├── producer/                       # 메시지 발행
│   ├── SeatStatusProducer.java     # 좌석 상태 변경
│   ├── ReservationEventProducer.java # 예약 이벤트
│   ├── PaymentEventProducer.java   # 결제 이벤트
│   └── NotificationEventProducer.java
├── consumer/                       # 메시지 소비
│   ├── NotificationConsumer.java  # 알림 발송 처리
│   ├── RefundConsumer.java         # 환불 처리
│   └── RetryableConsumer.java      # 재시도 지원
└── message/                        # 메시지 DTO
    ├── SeatStatusMessage.java
    ├── ReservationCreatedMessage.java
    ├── PaymentCompletedMessage.java
    └── NotificationMessage.java
```

### 3.4 websocket/ - WebSocket 구현

```
infrastructure/websocket/
├── config/
│   ├── WebSocketConfig.java
│   └── SocketRegistry.java
├── handler/                        # WebSocket 핸들러
│   ├── SeatStatusHandler.java
│   ├── PopularSectionHandler.java
│   └── ScheduleInfoHandler.java
├── broker/
│   └── SeatStatusBroker.java
└── dto/
    ├── SeatStatusBroadcast.java
    └── PopularSectionBroadcast.java
```

### 3.5 external/ - 외부 API 연동

```
infrastructure/external/
├── payment/                        # PG사 연동
│   ├── kakaopay/
│   │   ├── KakaoPayClient.java
│   │   ├── KakaoPayProperties.java
│   │   └── dto/
│   ├── naverpay/
│   ├── toss/
│   ├── kginitis/
│   └── PaymentGatewayClient.java   # 통합 인터페이스
├── notification/                   # 알림 서비스 연동
│   ├── email/
│   │   ├── SmtpEmailClient.java
│   │   ├── EmailTemplateRenderer.java
│   │   └── dto/
│   ├── push/
│   │   ├── FcmClient.java          # Firebase Cloud Messaging
│   │   ├── ApnsClient.java         # Apple Push Notification
│   │   └── dto/
│   └── sms/                        # 휴대폰 인증 (간편인증 API)
│       └── CoolsmsClient.java
└── phone/                          # 휴대폰 본인 확인 API
    ├── PhoneVerificationClient.java
    └── dto/
```

---

## 4. Application 계층 상세 구조

### 4.1 service/ - 애플리케이션 서비스

```
application/service/
├── user/                           # 회원 유스케이스
│   ├── SignUpService.java          # 회원가입 (U-01)
│   ├── LoginService.java           # 로그인 (U-02)
│   ├── TokenRefreshService.java    # 토큰 갱신 (U-03)
│   ├── PhoneVerificationService.java # 휴대폰 본인 확인 (U-05, U-06)
│   └── MyPageService.java          # 마이페이지 (U-07~U-12)
├── performance/                    # 공연 유스케이스
│   ├── PerformanceQueryService.java # 공연 목록/상세 조회 (P-01, P-02)
│   ├── ScheduleQueryService.java   # 회차 목록 조회 (P-03)
│   └── PopularSectionService.java  # 인기 구역 조회 (P-07)
├── seat/                           # 좌석 유스케이스
│   ├── SeatQueryService.java       # 좌석 조회 (S-01, S-02)
│   ├── SeatLockService.java        # 좌석 잠금 (S-03)
│   └── SeatUnlockService.java      # 좌석 잠금 해제 (S-04)
├── reservation/                    # 예약 유스케이스
│   ├── ReservationCreateService.java # 예약 생성 (R-01)
│   ├── ReservationQueryService.java # 예약 조회 (R-02, R-03)
│   ├── ReservationCancelService.java # 예약 취소 (R-04)
│   └── ReservationAutoCancelService.java # 자동 취소 (R-05)
├── payment/                        # 결제 유스케이스
│   ├── PaymentPrepareService.java  # 결제 준비 (PAY-01)
│   ├── PaymentConfirmService.java  # 결제 확정 (PAY-03)
│   ├── PaymentCallbackService.java # 콜백 처리 (PAY-04)
│   ├── RefundRequestService.java   # 환불 요청 (PAY-06, PAY-07)
│   └── RefundProcessService.java   # 환불 처리 (PAY-08)
├── ticket/                         # 티켓 유스케이스
│   ├── TicketIssueService.java     # QR 티켓 발급 (T-02, T-03)
│   ├── TicketVerifyService.java    # 티켓 검증 (T-04)
│   └── EntryProcessService.java    # 입장 완료 처리 (T-06)
└── notification/                   # 알림 유스케이스
    ├── NotificationSendService.java # 알림 발송
    └── ScheduledNotificationService.java # 스케줄 알림 (N-06, N-07)
```

### 4.2 facade/ - 트랜잭션 퍼사드

```
application/facade/
├── ReservationFlowFacade.java      # 예약~결제 흐름 (X-02)
├── CancellationFlowFacade.java     # 취소~환불 흐름 (X-03)
└── EntryFlowFacade.java            # 입장 흐름 (X-04)
```

---

## 5. Interfaces 계층 상세 구조

### 5.1 rest/ - REST Controller

```
interfaces/rest/
├── AuthController.java             # POST /api/auth/*
├── UserController.java              # GET /api/users/me
├── PerformanceController.java      # GET /api/performances/*
├── SeatController.java             # POST /api/seats/lock
├── ReservationController.java      # POST /api/reservations
├── PaymentController.java          # POST /api/payments/*
├── TicketController.java           # GET /api/tickets/*
└── NotificationController.java     # GET /api/notifications
```

### 5.2 websocket/ - WebSocket Controller

```
interfaces/websocket/
├── SeatStatusWebSocketHandler.java      # /topic/seats/{scheduleId}
├── PopularSectionWebSocketHandler.java  # /topic/sections/{scheduleId}/popularity
└── ScheduleInfoWebSocketHandler.java    # /topic/schedule/{scheduleId}
```

---

## 6. Global 계층 상세 구조

### 6.1 config/ - 설정 클래스

```
global/config/
├── SecurityConfig.java             # Spring Security 설정
├── JwtConfig.java                  # JWT 설정
├── RedisConfig.java                # Redis 설정
├── JpaConfig.java                  # JPA 설정
├── WebSocketConfig.java            # WebSocket 설정
├── KafkaConfig.java                # Kafka 설정
├── AsyncConfig.java                # @Async 설정
└── CacheConfig.java                # 캐시 설정
```

### 6.2 error/ - 에러 처리

```
global/error/
├── exception/
│   ├── BusinessException.java
│   ├── UnauthorizedException.java
│   └── NotFoundException.java
├── code/
│   ├── ErrorCode.java
│   └── impl/
│       ├── AuthErrorCode.java      # AUTH_001~003
│       ├── UserErrorCode.java      # USER_001~003
│       ├── SeatErrorCode.java      # SEAT_001~002
│       └── PaymentErrorCode.java  # PAY_001~002
└── handler/
    └── GlobalExceptionHandler.java
```

### 6.3 common/ - 공통 클래스

```
global/common/
├── dto/
│   ├── ApiResponse.java            # 공통 응답
│   └── ErrorResponse.java
├── annotation/
│   ├── CurrentUser.java            # @CurrentUser
│   └── RateLimit.java              # @RateLimit
├── aspect/
│   ├── RateLimitAspect.java
│   └── DistributedLockAspect.java
└── util/
    ├── JwtUtil.java
    ├── PasswordUtil.java
    └── QrGenerator.java
```

### 6.4 scheduler/ - 스케줄러

```
global/scheduler/
├── CleanupExpiredLocksScheduler.java       # 30초마다 만료된 잠금 정리
├── CleanupExpiredReservationsScheduler.java # 60초마다 만료된 예약 정리
├── PerformanceDayNotificationScheduler.java # 오전 9시 공연 당일 알림
└── PerformanceStartNotificationScheduler.java # 공연 시작 1시간 전 알림
```

---

## 7. 리소스 폴더 구조

```
urmole/src/main/resources/
├── application.yml                 # 환경 설정
├── application-dev.yml
├── application-prod.yml
├── db/migration/                   # Flyway DB 마이그레이션
│   ├── V1__init_users.sql
│   ├── V2__init_performances.sql
│   ├── V3__init_seats.sql
│   ├── V4__init_reservations.sql
│   ├── V5__init_payments.sql
│   └── V6__init_notifications.sql
└── templates/                      # 이메일 템플릿
    ├── email/
    │   ├── reservation-created.html
    │   ├── payment-completed.html
    │   └── refunded.html
    └── sms/
        └── verification.txt
```

---

## 8. 테스트 폴더 구조

```
urmole/src/test/java/com/team_tree/urmole/
├── domain/                         # 도메인 단위 테스트
│   ├── user/
│   ├── seat/
│   │   └── SeatConcurrencyServiceTest.java # 동시성 테스트
│   └── ...
├── application/                    # 애플리케이션 서비스 테스트
│   └── ...
├── infrastructure/                 # 인프라 테스트
│   ├── redis/
│   └── external/
└── integration/                    # 통합 테스트
    ├── reservation/                # 예약~결제 통합 테스트
    └── payment/                    # 결제~환불 통합 테스트
```

---

## 9. 도메인 간 의존성 다이어그램

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           도메인 간 의존성                               │
└─────────────────────────────────────────────────────────────────────────┘

    ┌──────────┐
    │  회원    │
    │  User    │
    └────┬─────┘
         │ 1
         │
         ▼
    ┌──────────┐     ┌──────────┐     ┌──────────┐
    │  예약    │────▶│  결제    │────▶│  환불    │
    │Reservation│     │ Payment  │     │ Refund   │
    └────┬─────┘     └──────────┘     └──────────┘
         │
         │ *
         ▼
    ┌──────────┐     ┌──────────┐
    │  좌석    │◀────│  공연    │
    │  Seat    │     │Performance│
    └────┬─────┘     └──────────┘
         │
         │ *
         ▼
    ┌──────────┐
    │  티켓    │
    │  Ticket  │
    └──────────┘

    ┌──────────────────────────────────────┐
    │           알림 Notification           │
    │        (모든 도메인에서 발생)          │
    └──────────────────────────────────────┘
```

---

## 10. 헥사고날 아키텍처 원칙

### 10.1 의존성 방향

```
interfaces ─────▶ application ─────▶ domain
                           │           │
                           ▼           ▼
                      infrastructure ◀┘
```

- **domain**: 외부 의존성 없음, 순수 자바 코드
- **application**: domain에만 의존
- **infrastructure**: domain 인터페이스 구현
- **interfaces**: application 서비스 호출

### 10.2 포트와 어댑터

| 포트 (Port) | 어댑터 (Adapter) |
|------------|-----------------|
| UserRepository | JPA, Redis 캐시 |
| SeatRepository | JPA + Redis 락 |
| PaymentGateway | KakaoPay, NaverPay |
| NotificationSender | Email, Push, SMS |
| WebSocketBroker | Spring WebSocket |

---

## 11. 동시성 제어 메커니즘

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        이중 장치: Redis + DB                            │
└─────────────────────────────────────────────────────────────────────────┘

     [요청]                [1차 방어]              [2차 방어]
        │                       │                       │
        ▼                       ▼                       ▼
   사용자 A  ──────▶  Redis SET NX    ──────▶  DB UPDATE (낙관적 락)
        │               (분산 락)                (version 컬럼)
        │                       │                       │
        │                       ▼                       ▼
        │                  락 획득 성공         version 일치 시
        │                       │                   업데이트 성공
        │                       │                       │
        │                       ◀───────────────────────┘
        │                       │
        ▼                       ▼
   사용자 B  ──────▶  Redis SET NX 실패  ◀───  "이미 선택된 좌석"
```

---

## 12. 다음 단계

이 설계가 승인되면 다음 작업을 진행합니다:
1. 도메인 모델(Entity, 값 객체) 구현
2. Repository 인터페이스 정의
3. Infrastructure 레이어 구현 (JPA, Redis)
4. Application Service 구현
5. REST Controller 구현
6. 통합 테스트 작성
