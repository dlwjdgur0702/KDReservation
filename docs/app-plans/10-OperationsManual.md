# 야구 경기 예약 시스템 운영 메뉴얼

---

## 버전 정보
- **버전**: 1.0
- **작성일**: 2026-03-04
- **작성자**: KDReservation Team
- **상태**: 초안

---

## 1. 서버 배포

### 1.1 사전 요구사항

| 항목 | 요구사항 |
|-----|----------|
| **OS** | Ubuntu 22.04 LTS 또는 Amazon Linux 2023 |
| **Docker** | 24.0+ |
| **Docker Compose** | 2.20+ |
| **Java** | 17 LTS (로컬 빌드용) |
| **Node.js** | 20 LTS (프론트엔드 빌드용) |
| **메모리** | 최소 8GB (권장 16GB) |
| **디스크** | 최소 50GB |

### 1.2 Docker Compose 배포

#### 1. 배포 파일 준비

```bash
# 프로젝트 클론
git clone https://github.com/example/KDReservation.git
cd KDReservation

# 환경 변수 파일 복사
cp .env.example .env

# 환경 변수 설정
vi .env
```

#### 2. 환경 변수 설정 (.env)

```bash
# Application
SPRING_PROFILES_ACTIVE=prod
SERVER_PORT=8080

# Database
DB_HOST=mariadb
DB_PORT=3306
DB_NAME=kdreservation
DB_USERNAME=dbuser
DB_PASSWORD=dbpassword

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=redispassword

# Kafka
KAFKA_BOOTSTRAP_SERVERS=kafka:9092

# JWT
JWT_SECRET=your-secret-key-min-256-bits
JWT_ACCESS_TOKEN_EXPIRATION=3600000
JWT_REFRESH_TOKEN_EXPIRATION=1209600000

# OAuth
KAKAO_CLIENT_ID=your-kakao-client-id
KAKAO_CLIENT_SECRET=your-kakao-client-secret
NAVER_CLIENT_ID=your-naver-client-id
NAVER_CLIENT_SECRET=your-naver-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Payment
KAKAOPAY_ADMIN_KEY=your-kakaopay-admin-key
NAVERPAY_CLIENT_ID=your-naverpay-client-id
TOSS_CLIENT_SECRET=your-toss-client-secret
INISIS_MID=your-inisis-mid
INISIS_SIGN_KEY=your-inisis-sign-key

# FCM
FCM_SERVICE_ACCOUNT_KEY=your-fcm-key

# Email
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USERNAME=your-email
SMTP_PASSWORD=your-email-password
```

#### 3. 배포 실행

```bash
# Docker 이미지 빌드 및 컨테이너 시작
docker-compose up -d

# 로그 확인
docker-compose logs -f

# 컨테이너 상태 확인
docker-compose ps
```

### 1.3 Kubernetes 배포 (선택)

#### 1. Deployment 배포

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kdreservation-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: kdreservation-api
  template:
    metadata:
      labels:
        app: kdreservation-api
    spec:
      containers:
      - name: api
        image: your-registry/kdreservation-api:latest
        ports:
        - containerPort: 8080
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "prod"
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: host
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /actuator/health
            port: 8080
          initialDelaySeconds: 60
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /actuator/health/readiness
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 5
```

#### 2. Service 배포

```yaml
apiVersion: v1
kind: Service
metadata:
  name: kdreservation-api-service
spec:
  selector:
    app: kdreservation-api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8080
  type: LoadBalancer
```

---

## 2. 설정 관리

### 2.1 Application 설정

#### application-prod.yml

```yaml
spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000

  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MariaDBDialect

  data:
    redis:
      host: ${REDIS_HOST}
      port: ${REDIS_PORT}
      password: ${REDIS_PASSWORD}
      lettuce:
        pool:
          max-active: 20
          max-idle: 10
          min-idle: 5

  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer
    consumer:
      group-id: kdreservation-group
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.apache.kafka.common.serialization.StringDeserializer

server:
  port: ${SERVER_PORT}
  compression:
    enabled: true
    mime-types: application/json,application/xml,text/html,text/xml,text/plain

management:
  endpoints:
    web:
      exposure:
        include: health,metrics,info,prometheus
  endpoint:
    health:
      show-details: always
  metrics:
    export:
      prometheus:
        enabled: true

logging:
  level:
    com.team_tree.urmole: INFO
    org.springframework.security: WARN
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: /var/log/kdreservation/application.log
```

### 2.2 Nginx 설정

```nginx
upstream backend {
    least_conn;
    server app1:8080;
    server app2:8080;
    server app3:8080;
}

server {
    listen 443 ssl http2;
    server_name api.example.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    location /api/ {
        proxy_pass http://backend/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location /ws/ {
        proxy_pass http://backend/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 3600s;
    }

    location /static/ {
        root /var/www/kdreservation;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 3. 모니터링

### 3.1 Prometheus + Grafana

#### Prometheus 설정 (prometheus.yml)

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'kdreservation-api'
    static_configs:
      - targets: ['app1:8080', 'app2:8080', 'app3:8080']
    metrics_path: '/actuator/prometheus'

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']

  - job_name: 'mariadb'
    static_configs:
      - targets: ['mariadb:3306']
```

#### Grafana 대시보드 주요 메트릭

| 대시보드 | 메트릭 |
|---------|--------|
| **API** | Request Rate, Response Time, Error Rate |
| **JVM** | Heap Memory, GC Time, Thread Count |
| **Database** | Connection Pool, Query Time, Slow Query |
| **Redis** | Memory, Commands, Connections |
| **Kafka** | Messages, Lag, Consumer Group |

### 3.2 Health Check

#### 엔드포인트

| 엔드포인트 | 설명 |
|----------|------|
| `/actuator/health` | 전체 헬스 체크 |
| `/actuator/health/readiness` | 레디니스 프로브 |
| `/actuator/health/liveness` | 라이브니스 프로브 |

#### Health Check 스크립트

```bash
#!/bin/bash
HEALTH_URL="http://localhost:8080/actuator/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ $RESPONSE -eq 200 ]; then
    echo "Service is healthy"
    exit 0
else
    echo "Service is unhealthy (HTTP $RESPONSE)"
    exit 1
fi
```

---

## 4. 장애 대응

### 4.1 일반적인 장애 시나리오

| 장애 유형 | 증상 | 조치 방법 |
|----------|------|----------|
| **API 서버 다운** | 502/503 에러 | Docker 컨테이너 재시작, 오토스케일링 확인 |
| **DB 연결 실패** | 500 에러, Connection Pool 고갈 | Connection Pool 확인, DB 재시작 |
| **Redis 다운** | 좌석 락 실패, 캐시 미스 | Redis 재시작, Sentinel 장애 복구 확인 |
| **Kafka 다운** | 알림 발송 실패 | Kafka 재시작, 메시지 큐 확인 |
| **디스크 부족** | 로그 기록 실패 | 로그 정리, 디스크 확보 |

### 4.2 장애 대응 절차

#### 1단계: 장애 감지

```bash
# 로그 확인
docker-compose logs -f --tail=100 api

# 헬스 체크
curl http://localhost:8080/actuator/health

# 리소스 사용량 확인
docker stats
```

#### 2단계: 즉시 조치

```bash
# API 서버 재시작
docker-compose restart api

# 전체 재시작
docker-compose restart

# 강제 재시작
docker-compose down && docker-compose up -d
```

#### 3단계: 근본 원인 분석

```bash
# 로그 파일 확인
tail -f /var/log/kdreservation/application.log

# DB 상태 확인
docker exec -it mariadb mysql -u root -p

# Redis 상태 확인
docker exec -it redis redis-cli INFO
```

### 4.3 백업 및 복구

#### DB 백업

```bash
# 전체 백업
docker exec mariadb mysqldump -u root -p kdreservation > backup_$(date +%Y%m%d).sql

# 증분 백업 (Binary Log)
docker exec mariadb mysqlbinlog --start-datetime="2026-03-04 00:00:00" mysql-bin.000001 > incremental.sql
```

#### DB 복구

```bash
# 백업 복구
docker exec -i mariadb mysql -u root -p kdreservation < backup_20260304.sql

# Binary Log 적용
docker exec -i mariadb mysqlbinlog mysql-bin.000001 | docker exec -i mariadb mysql -u root -p kdreservation
```

---

## 5. 운영 가이드

### 5.1 일일 점검

| 항목 | 확인 사항 |
|-----|----------|
| **서버 상태** | Docker 컨테이너 상태, CPU/메모리 사용량 |
| **API** | 응답 시간, 에러율 |
| **DB** | Connection Pool, 슬로우 쿼리 |
| **Redis** | 메모리 사용량, 키 개수 |
| **로그** | ERROR 레벨 로그 확인 |

### 5.2 주간 점검

| 항목 | 확인 사항 |
|-----|----------|
| **백업** | 백업 정상 완료 여부 |
| **디스크** | 디스크 사용량 (80% 미만 유지) |
| **보안** | 보안 패치 적용 여부 |
| **성능** | 성능 저하 여부, 병목 포인트 |

### 5.3 월간 점검

| 항목 | 확인 사항 |
|-----|----------|
| **로그** | 로그 아카이빙, 오래된 로그 삭제 |
| **DB** | 인덱스 최적화, 통계 정보 갱신 |
| **용량** | 용량 계획 수립, 확장 필요성 검토 |

---

## 6. 문의 및 지원

| 항목 | 연락처 |
|-----|--------|
| **운영팀** | ops@example.com |
| **개발팀** | dev@example.com |
| **긴급 연락** | 02-1234-5678 |

---

## 7. 변경 이력

| 버전 | 날짜 | 변경 내용 | 작성자 |
|-----|------|----------|--------|
| 1.0 | 2026-03-04 | 초안 작성 | KDReservation Team |
