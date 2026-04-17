# Health Check API 설계

## 개요
여러 서버 환경에서 운영되는 애플리케이션의 인프라 서비스 상태를 실시간으로 모니터링하는 Health Check API를 구현한다.

## 아키텍처

```
AdminDashController (/api/admin/dash)
├── GET /reservation/count (기존)
├── GET /reservation/total-revenue (기존)
└── GET /health (신규)
    ↓
HealthCheckService
├── DatabaseHealthChecker
├── RedisHealthChecker
├── KafkaHealthChecker
├── TossPaymentHealthChecker
└── OAuthHealthChecker
```

## 구성 요소

### 1. AdminDashController 수정
- **위치**: `urmole/src/main/java/com/team_tree/urmole/interfaces/rest/admin/AdminDashController.java`
- **변경사항**:
  - 기존 `HealthController` 삭제 (`/api/health`)
  - `GET /api/admin/dash/health` 엔드포인트 추가
  - `@PreAuthorize("hasRole('ROLE_ADMIN')")` 유지

### 2. HealthCheckService (신규)
- **위치**: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/HealthCheckService.java`
- **역할**: 각 health checker를 병렬 실행하고 전체 상태 계산
- **특징**:
  - 타임아웃 설정 (각 체커 5초)
  - 병렬 실행으로 응답 시간 최소화
  - 전체 상태: 모든 서비스 UP이면 `HEALTHY`, 하나라도 DOWN이면 `UNHEALTHY`

### 3. ServiceHealthChecker 인터페이스 (신규)
- **위치**: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/ServiceHealthChecker.java`
- **계약**:
```java
public interface ServiceHealthChecker {
    String getName();
    HealthCheckResult check();
}

record HealthCheckResult(String status, long latencyMs, String error) {}
```

### 4. 개별 HealthChecker 구현체들 (신규)
- **위치**: `urmole/src/main/java/com/team_tree/urmole/application/service/admin/health/`
- **구현체**:
  - `DatabaseHealthChecker` - JDBC ping 또는 간단한 쿼리 실행
  - `RedisHealthChecker` - RedisTemplate ping 또는 set/get 테스트
  - `KafkaHealthChecker` - KafkaTemplate 또는 AdminClient 연결 확인
  - `TossPaymentHealthChecker` - Toss API health endpoint 호출
  - `OAuthHealthChecker` - Google/Kakao 토큰 검증 endpoint 호출

### 5. DTO 클래스들 (신규)
- **위치**: `urmole/src/main/java/com/team_tree/urmole/interfaces/dto/response/health/`
- **클래스들**:
  - `HealthResponse.java` - 전체 응답
  - `ServiceHealthStatus.java` - 개별 서비스 상태

## API 명세

### GET /api/admin/dash/health

**요청:**
- Headers: `Authorization: Bearer <token>` (ROLE_ADMIN 필요)

**응답 (200 OK):**
```json
{
  "status": "HEALTHY",
  "timestamp": "2026-04-15T10:30:00",
  "services": [
    {
      "name": "database",
      "status": "UP",
      "latencyMs": 5
    },
    {
      "name": "redis",
      "status": "UP",
      "latencyMs": 2
    },
    {
      "name": "kafka",
      "status": "DOWN",
      "error": "Connection refused: localhost:9092"
    },
    {
      "name": "tossPayment",
      "status": "UP",
      "latencyMs": 145
    },
    {
      "name": "oauth",
      "status": "UP",
      "latencyMs": 89
    }
  ]
}
```

**상태 값:**
- `status`: `"HEALTHY"` | `"UNHEALTHY"`
- `services[].status`: `"UP"` | `"DOWN"`

## 데이터 흐름

1. 클라이언트 → `GET /api/admin/dash/health`
2. `AdminDashController` → `HealthCheckService.checkAll()`
3. `HealthCheckService` → 모든 checker를 병렬 실행 (ExecutorService 또는 CompletableFuture)
4. 각 checker → 서비스 연결 확인 및 응답 시간 측정
5. `HealthCheckService` → 결과 집계 및 전체 상태 계산
6. `AdminDashController` → JSON 응답 반환

## 타임아웃 및 오류 처리

| 상황 | 처리 |
|------|------|
| 서비스 연결 성공 | status: "UP", latencyMs: 실제 측정값 |
| 서비스 연결 실패 | status: "DOWN", error: 예외 메시지 |
| 타임아웃 (5초) | status: "DOWN", error: "Timeout after 5000ms" |
| Checker 자체 예외 | status: "DOWN", error: 예외 메시지 |

## 삭제 파일

- `urmole/src/main/java/com/team_tree/urmole/interfaces/rest/common/HealthController.java`

## 의존성 추가 필요 여부

없음 (기존 의존성으로 충분)

## 디렉토리 구조

```
urmole/
├── src/main/java/com/team_tree/urmole/
│   ├── application/service/admin/
│   │   ├── DashboardService.java (기존)
│   │   ├── HealthCheckService.java (신규)
│   │   └── health/
│   │       ├── ServiceHealthChecker.java (신규)
│   │       ├── DatabaseHealthChecker.java (신규)
│   │       ├── RedisHealthChecker.java (신규)
│   │       ├── KafkaHealthChecker.java (신규)
│   │       ├── TossPaymentHealthChecker.java (신규)
│   │       └── OAuthHealthChecker.java (신규)
│   └── interfaces/
│       ├── dto/response/health/ (신규 디렉토리)
│       │   ├── HealthResponse.java (신규)
│       │   └── ServiceHealthStatus.java (신규)
│       └── rest/
│           ├── admin/
│           │   └── AdminDashController.java (수정)
│           └── common/
│               └── HealthController.java (삭제)
```

## 테스트 계획

1. **단위 테스트**: 각 HealthChecker 별도 테스트
2. **통합 테스트**: HealthCheckService 전체 흐름 테스트
3. **API 테스트**: AdminDashController 엔드포인트 테스트
4. **타임아웃 시나리오**: 의도적으로 서비스를 중단하고 DOWN 상태 확인

## 향후 확장 가능성

- Slack/Email 알림 연동 (UNHEALTHY 시)
- Prometheus/Grafana 메트릭 연동
- Health Check 이력 저장 (DB)
- 서비스별 임계값 설정 (latencyMs 기준)
