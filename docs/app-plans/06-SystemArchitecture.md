# 야구 경기 예약 시스템 시스템 아키텍처

---

## 버전 정보
- **버전**: 1.0
- **작성일**: 2026-03-04
- **작성자**: KDReservation Team
- **상태**: 초안

---

## 1. 전체 구조

### 1.1 아키텍처 다이어그램

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
│                       (React Web Application)                           │
└──────────────────────────────────────┬──────────────────────────────────┘
                                       │
                          ┌────────────┴────────────┐
                          │                         │
                    HTTP/HTTPS              WebSocket (STOMP)
                          │                         │
┌─────────────────────────▼─────────────────────────▼────────────────────┐
│                           API GATEWAY                                   │
│                   (Nginx / Load Balancer)                               │
│                                                                        │
│  - SSL Termination                                                    │
│  - Load Balancing                                                     │
│  - Rate Limiting                                                      │
│  - Static Files                                                       │
└──────────────────────────────────────┬──────────────────────────────────┘
                                       │
┌──────────────────────────────────────▼──────────────────────────────────┐
│                        APPLICATION LAYER                                │
│                    (Spring Boot 3.x)                                   │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │                    REST API Controller                         │   │
│  │  - AuthController    - MatchController                         │   │
│  │  - TeamController    - StadiumController                       │   │
│  │  - SeatController    - ReservationController                   │   │
│  │  - PaymentController - AdminController                         │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │                      Service Layer                             │   │
│  │  - AuthService        - MatchService                           │   │
│  │  - TeamService        - StadiumService                         │   │
│  │  - SeatService        - ReservationService                     │   │
│  │  - PaymentService     - AdminService                           │   │
│  │  - NotificationService                                         │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │                    Domain Layer                                │   │
│  │  - Users              - Match                                   │   │
│  │  - MatchSchedule      - Team                                   │   │
│  │  - Stadium            - Seat                                   │   │
│  │  - SeatSection        - Reservation                            │   │
│  │  - Payment            - Refund                                 │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │                  Infrastructure Layer                          │   │
│  │  - Repository (JPA)    - RedisLockManager                      │   │
│  │  - WebSocketPublisher - KafkaProducer                         │   │
│  │  - EmailService        - FCMService                            │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
└─────────────┬────────────────────────────────────────┬───────────────┘
              │                                        │
┌─────────────▼──────────────┐           ┌────────────▼─────────────┐
│      MESSAGE QUEUE         │           │   WEBSOCKET SERVER       │
│    (Apache Kafka)          │           │  (Spring WebSocket)      │
│                            │           │                           │
│  - seat-lock-topic         │           │  - /topic/seats/{id}     │
│  - payment-topic           │           │  - /topic/schedule/{id}  │
│  - notification-topic      │           │  - /user/queue/reservation│
└─────────────┬──────────────┘           └────────────┬─────────────┘
              │                                        │
┌─────────────▼────────────────────────────────────────▼──────────────┐
│                          DATA LAYER                                    │
│                                                                        │
│  ┌──────────────────────┐  ┌─────────────────────────────────────┐  │
│  │      Redis           │  │          MariaDB                    │  │
│  │  - Distributed Lock  │  │  - Users                           │  │
│  │  - Seat Status Cache │  │  - Match, MatchSchedule            │  │
│  │  - Session Storage   │  │  - Team, Stadium                   │  │
│  │                      │  │  - Seat, SeatSection               │  │
│  │                      │  │  - Reservation                     │  │
│  │                      │  │  - Payment, Refund                 │  │
│  └──────────────────────┘  └─────────────────────────────────────┘  │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │              External Services                                   │   │
│  │  - OAuth 2.0 (Kakao, Naver, Google)                            │   │
│  │  - Phone Verification (NICE)                                   │   │
│  │  - Payment Gateway (KakaoPay, NaverPay, Toss, KG Inisis)       │   │
│  │  - FCM (Push Notification)                                     │   │
│  │  - SMTP (Email)                                                │   │
│  └────────────────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────────────────┘
```

### 1.2 계층별 설명

| 계층 | 설명 | 기술 스택 |
|-----|------|----------|
| **Client** | 사용자 인터페이스 | React 18+ |
| **API Gateway** | 라우팅, 로드밸런싱, 보안 | Nginx |
| **Application** | 비즈니스 로직 처리 | Spring Boot 3.x |
| **Message Queue** | 비동기 메시지 처리 | Apache Kafka |
| **Data** | 데이터 저장 | Redis, MariaDB |
| **External** | 외부 서비스 연동 | OAuth, PG사, FCM, SMTP |

---

## 2. 기술 스택

### 2.1 백엔드

| 컴포넌트 | 기술 | 버전 | 설명 |
|---------|------|------|------|
| **언어** | Java | 17 LTS | |
| **프레임워크** | Spring Boot | 3.2+ | |
| **빌드 도구** | Gradle | 8.x | |
| **ORM** | Spring Data JPA | 3.2+ | Hibernate |
| **데이터베이스** | MariaDB | 10.11+ | |
| **캐시/락** | Redis | 7.2+ | |
| **메시지 큐** | Apache Kafka | 3.6+ | |
| **WebSocket** | Spring WebSocket | 3.2+ | STOMP |
| **보안** | Spring Security + JWT | 3.2+ | |
| **API 문서** | SpringDoc OpenAPI | 2.3+ | Swagger UI |

### 2.2 프론트엔드

| 컴포넌트 | 기술 | 버전 | 설명 |
|---------|------|------|------|
| **언어** | TypeScript | 5.x | |
| **프레임워크** | React | 18.2+ | |
| **상태 관리** | Zustand / Jotai | 4.x | |
| **라우터** | React Router | 6.x | |
| **HTTP 클라이언트** | Axios | 1.6+ | |
| **실시간 통신** | SockJS + STOMP | 1.x | |
| **UI 라이브러리** | TailwindCSS / Headless UI | 3.x | |
| **폼** | React Hook Form | 7.x | |
| **빌드 도구** | Vite | 5.x | |

### 2.3 인프라

| 컴포넌트 | 기술 | 설명 |
|---------|------|------|
| **웹 서버** | Nginx | Reverse Proxy, Load Balancer |
| **컨테이너** | Docker | 애플리케이션 컨테이너화 |
| **오케스트레이션** | Docker Compose (개발) | 로컬 개발 환경 |
| **CI/CD** | GitHub Actions | 자동화 빌드/배포 |
| **모니터링** | Prometheus + Grafana | 메트릭 수집 및 대시보드 |
| **로그** | ELK Stack | 로그 수집 및 분석 |

---

## 3. 네트워크 구성

### 3.1 포트 구성

| 서비스 | 내부 포트 | 외부 노출 |
|-------|----------|----------|
| Nginx | 80, 443 | Yes |
| Spring Boot | 8080 | No |
| Redis | 6379 | No |
| MariaDB | 3306 | No |
| Kafka | 9092 | No |

### 3.2 통신 흐름

```
1. 사용자 → Nginx:443 (HTTPS)
2. Nginx → Spring Boot:8080 (HTTP)
3. Spring Boot → MariaDB:3306 (JDBC)
4. Spring Boot → Redis:6379 (Redis Protocol)
5. Spring Boot → Kafka:9092 (TCP)
6. Spring Boot → External APIs (HTTPS)
```

---

## 4. 확장성 고려사항

### 4.1 수평 확장

| 컴포넌트 | 확장 방법 | 설명 |
|---------|----------|------|
| **Spring Boot** | 여러 인스턴스 실행 | Nginx가 로드밸런싱 |
| **Redis** | Redis Cluster | 샤딩으로 데이터 분산 |
| **MariaDB** | Replication | Master-Slave 구성, 읽기 분리 |
| **Kafka** | Broker 추가 | 파티션 증가로 처리량 확장 |

### 4.2 확장 지점

```
┌─────────────────────────────────────────────────────────────────┐
│                          Nginx LB                               │
└─────┬───────────────────────────────┬───────────────────────┬───┘
      │                               │                       │
┌─────▼─────┐                   ┌─────▼─────┐           ┌─────▼─────┐
│ Spring 1  │                   │ Spring 2  │           │ Spring 3  │
└─────┬─────┘                   └─────┬─────┘           └─────┬─────┘
      │                               │                       │
      └───────────────┬────────────────┴───────────────────────┘
                      │
          ┌───────────┴───────────┐
          │                       │
    ┌─────▼─────┐          ┌─────▼─────┐
    │Redis Master│          │Redis Slave│
    └───────────┘          └───────────┘
```

### 4.3 병목 포인트 관리

| 병목 포인트 | 대응 방안 |
|-----------|----------|
| **API 서버** | 오토스케일링, 컨테이너 증설 |
| **DB** | Replication, 캐싱, Connection Pool |
| **Redis** | Cluster, 분산 락 최적화 |
| **Kafka** | 파티션 증가, Consumer 확장 |

---

## 5. 보안 아키텍처

### 5.1 인증/인가 흐름

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │────▶│ Nginx    │────▶│ Spring   │
│          │     │ (SSL)    │     │ Boot     │
└──────────┘     └──────────┘     └─────┬────┘
                                         │
                              ┌──────────▼──────────┐
                              │ 1. JWT 검증         │
                              │ 2. 권한 확인        │
                              │ 3. Rate Limiting    │
                              └──────────┬──────────┘
                                         │
                               ┌─────────▼─────────┐
                               │  Business Logic   │
                               └───────────────────┘
```

### 5.2 보안 레이어

| 레이어 | 보안 조치 |
|-------|----------|
| **Network** | HTTPS, VPC, Security Group |
| **API Gateway** | Rate Limiting, IP Whitelist |
| **Application** | JWT, RBAC, Input Validation |
| **Data** | 암호화, DB Access Control |
| **External** | 서명 검증, API Key |

---

## 6. 데이터 흐름

### 6.1 예약 데이터 흐름

```
Client                    Spring Boot                Redis           DB
  │                           │                         │              │
  ├─ 좌석 잠금 요청 ─────────▶│                         │              │
  │                           ├─ SET NX (Lock) ───────▶│              │
  │                           │◀── Success ────────────┤              │
  │◀── Lock 성공 ─────────────┤                         │              │
  │                           │                         │              │
  ├─ 예약 생성 ──────────────▶│                         │              │
  │                           ├─ INSERT ──────────────────────────────▶│
  │                           │◀── Reservation ID ────────────────────┤
  │◀── 예약 코드 ─────────────┤                         │              │
  │                           │                         │              │
  ├─ 결제 요청 ──────────────▶│                         │              │
  │                           ├─ PG사 API 호출         │              │
  │◀── 결제 완료 ─────────────┤                         │              │
  │                           │                         │              │
  │                           ├─ UPDATE (CONFIRMED) ──────────────────▶│
  │                           ├─ DELETE Lock ─────────▶│              │
  │                           ├─ Kafka Publish ────────│              │
  │◀── 완료 ──────────────────┤                         │              │
```

### 6.2 실시간 좌석 상태 브로드캐스트

```
Client 1                Spring Boot              WebSocket              Client 2
  │                        │                        │                      │
  ├─ 좌석 선택 ──────────▶│                        │                      │
  │                        ├─ Seat Lock             │                      │
  │                        ├─ Broadcast ──────────▶│                      │
  │◀─ 선택 완료 ───────────┤                        ├─── 좌석 LOCKED ────▶│
  │                        │                        │                      │
  │                        │                        │                      │
  │                        │                        │                      │
  │                        │                        │                      │
  │                        │                        │                      │
```

---

## 7. 배포 아키텍처

### 7.1 개발 환경 (Docker Compose)

```
┌─────────────────────────────────────────────────────────────────┐
│                      Docker Network                             │
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
│  │  Nginx  │  │ Spring  │  │  Redis  │  │ MariaDB │            │
│  │  :80    │  │  :8080  │  │  :6379  │  │  :3306  │            │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘            │
│       │            │            │            │                   │
│       └────────────┴────────────┴────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 운영 환경 (AWS 예시)

```
┌─────────────────────────────────────────────────────────────────┐
│                           AWS VPC                               │
│                                                                 │
│  Public Subnet                Private Subnet                     │
│  ┌──────────────┐          ┌─────────────────────────────────┐  │
│  │    ALB       │          │   ECS Cluster (Spring Boot)     │  │
│  │   (Nginx)    │◀────────▶│   ┌─────┐ ┌─────┐ ┌─────┐       │  │
│  │   :443      │          │   │Task1│ │Task2│ │Task3│       │  │
│  └──────┬───────┘          │   └──┬──┘ └──┬──┘ └──┬──┘       │  │
│         │                  └──────┼──────┼──────┼───────────┘  │
│         │                         │      │      │               │
│         │                  ┌──────▼┐ ┌──▼───┐ ┌▼──────┐       │
│         │                  │ Elasti│ │      │ │       │       │
│         └─────────────────▶│Cache │ │ RDS  │ │ Kafka │       │
│                            │(Redis)│ │(DB)  │ │(MSK)  │       │
│                            └───────┘ └──────┘ └───────┘       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. 모니터링 및 로깅

### 8.1 메트릭 수집

| 대상 | 도구 | 수집 항목 |
|-----|------|----------|
| **Application** | Micrometer + Prometheus | Request Count, Response Time, Error Rate |
| **JVM** | Micrometer + Prometheus | Heap, GC, Thread |
| **Database** | Exporter | Connection Pool, Query Time |
| **Redis** | Exporter | Memory, Commands, Connections |
| **Kafka** | JMX Exporter | Messages, Lag, Consumer Group |

### 8.2 로그 수집

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│ Spring  │────▶│ Filebeat│────▶│ Logstash│────▶│ Elasticsearch│
│ Boot    │     │         │     │         │     │             │
└─────────┘     └─────────┘     └────┬────┘     └──────┬──────┘
                                     │                 │
                                     └────────┬────────┘
                                              │
                                       ┌──────▼──────┐
                                       │   Kibana    │
                                       │ (Dashboard) │
                                       └─────────────┘
```

---

## 9. 장애 복구 전략

| 장애 유형 | 대응 방안 |
|----------|----------|
| **API 서버 다운** | Health Check + Auto Scaling |
| **Redis 다운** | Sentinel 자동 장애 복구 |
| **DB 다운** | Replication 자동 승격 |
| **Kafka 다운** | Broker 복제, Producer Retries |
| **네트워크 분리** | Retry, Circuit Breaker |
| **PG사 장애** | 다중 PG사 연동, Fallback |
