# Nginx Load Balancer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Spring Boot 앱 2개 인스턴스 앞에 Nginx 리버스 프록시 + 로드밸런서를 구축하고 Let's Encrypt 자동 SSL을 적용한다.

**Architecture:** Nginx 컨테이너가 80/443 포트를 받아 2개의 Spring Boot 컨테이너(app-1, app-2)로 라운드로빈 분산. Certbot 컨테이너가 Let's Encrypt 인증서를 자동 발급/갱신한다.

**Tech Stack:** Nginx (alpine), Certbot, Docker Compose, Spring Boot 3.5

---

## File Structure

| Action | File | Responsibility |
|--------|------|----------------|
| Create | `urmole/nginx/nginx.conf` | Nginx 리버스 프록시 + 로드밸런싱 설정 |
| Create | `urmole/nginx/conf.d/app.conf` | HTTP/HTTPS 서버 블록 (인증서 발급 전후 전환) |
| Create | `urmole/init-letsencrypt.sh` | 최초 SSL 인증서 발급 스크립트 |
| Modify | `urmole/docker-compose.yml` | app-1, app-2, nginx, certbot 서비스 추가 |
| Modify | `urmole/.env.example` | DOMAIN, EMAIL 변수 추가 |
| Modify | `urmole/.env` | DOMAIN, EMAIL 변수 추가 (플레이스홀더) |

---

### Task 1: Nginx 설정 파일 작성

**Files:**
- Create: `urmole/nginx/nginx.conf`
- Create: `urmole/nginx/conf.d/app.conf`

- [ ] **Step 1: nginx.conf 작성**

```
urmole/nginx/nginx.conf
```

```nginx
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    sendfile        on;
    keepalive_timeout 65;

    # Logging
    access_log /var/log/nginx/access.log;
    error_log  /var/log/nginx/error.log;

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    include /etc/nginx/conf.d/*.conf;
}
```

- [ ] **Step 2: app.conf 작성 (HTTP + HTTPS + 로드밸런싱)**

```
urmole/nginx/conf.d/app.conf
```

```nginx
upstream spring_backend {
    server app-1:8080 max_fails=2 fail_timeout=30s;
    server app-2:8080 max_fails=2 fail_timeout=30s;
}

server {
    listen 80;
    server_name ${DOMAIN} www.${DOMAIN};

    # ACME challenge for Let's Encrypt
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    # Redirect HTTP to HTTPS (activated after cert issuance)
    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl;
    server_name ${DOMAIN} www.${DOMAIN};

    # SSL certificates
    ssl_certificate     /etc/letsencrypt/live/${DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${DOMAIN}/privkey.pem;

    # SSL settings
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Static files
    location /images/ {
        alias /app/images/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Reverse proxy to Spring Boot
    location / {
        proxy_pass http://spring_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Error pages
    error_page 502 503 /50x.html;
    location = /50x.html {
        default_type text/html;
        return 503 '<html><body><h1>Service Temporarily Unavailable</h1><p>The server is temporarily unable to handle your request. Please try again later.</p></body></html>';
    }
}
```

- [ ] **Step 3: 커밋**

```bash
git add urmole/nginx/
git commit -m "feat: add nginx reverse proxy and load balancer config"
```

---

### Task 2: Let's Encrypt 초기화 스크립트 작성

**Files:**
- Create: `urmole/init-letsencrypt.sh`

- [ ] **Step 1: init-letsencrypt.sh 작성**

```bash
#!/bin/bash

# Let's Encrypt 초기 인증서 발급 스크립트
# 사용법: ./init-letsencrypt.sh

if ! command -v docker &> /dev/null; then
    echo "Error: docker is not installed."
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    echo "Error: docker compose is not installed."
    exit 1
fi

# .env에서 도메인/이메일 읽기
source .env

if [ -z "$DOMAIN" ] || [ "$DOMAIN" = "your-domain.com" ]; then
    echo "Error: .env 파일에 DOMAIN을 설정해주세요."
    exit 1
fi

if [ -z "$EMAIL" ] || [ "$EMAIL" = "your-email@example.com" ]; then
    echo "Error: .env 파일에 EMAIL을 설정해주세요."
    exit 1
fi

echo "=== 도메인: $DOMAIN, 이메일: $EMAIL ==="

# 인증서 디렉토리 생성
mkdir -p certbot/conf certbot/www

# 더미 인증서로 Nginx 시작 (첫 발급용)
echo "=== 임시 자체서명 인증서 생성 ==="
openssl req -x509 -nodes -newkey rsa:4096 \
    -days 1 \
    -keyout certbot/conf/live/$DOMAIN/privkey.pem \
    -out certbot/conf/live/$DOMAIN/fullchain.pem \
    -subj "/CN=localhost"

mkdir -p certbot/conf/live/$DOMAIN
openssl req -x509 -nodes -newkey rsa:4096 \
    -days 1 \
    -keyout certbot/conf/live/$DOMAIN/privkey.pem \
    -out certbot/conf/live/$DOMAIN/fullchain.pem \
    -subj "/CN=localhost" 2>/dev/null || true

# Nginx 시작
echo "=== Nginx 시작 ==="
docker compose up -d nginx

# 인증서 발급 대기
sleep 5

# Let's Encrypt 인증서 발급
echo "=== Let's Encrypt 인증서 발급 ==="
docker compose run --rm certbot certonly \
    --webroot \
    --webroot-path /var/www/certbot \
    -d $DOMAIN \
    -d www.$DOMAIN \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    --non-interactive

# Nginx 재시작 (실제 인증서로)
echo "=== Nginx 재시작 ==="
docker compose exec nginx nginx -s reload

echo "=== 완료! ==="
echo "HTTPS가 활성화되었습니다: https://$DOMAIN"
```

- [ ] **Step 2: 실행 권한 부여 및 커밋**

```bash
chmod +x urmole/init-letsencrypt.sh
git add urmole/init-letsencrypt.sh
git commit -m "feat: add letsencrypt init script"
```

---

### Task 3: docker-compose.yml 수정

**Files:**
- Modify: `urmole/docker-compose.yml`

- [ ] **Step 1: docker-compose.yml 수정**

기존 `app` 서비스를 `app-1`, `app-2`로 분리하고, `nginx`, `certbot` 서비스를 추가한다.

```yaml
services:
  app-1:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: urmole-app-1
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - DB_PASSWORD=urmole123
      - MAIL_USERNAME=${MAIL_USERNAME}
      - MAIL_PASSWORD=${MAIL_PASSWORD}
      - TOSS_CLIENT_KEY=${TOSS_CLIENT_KEY}
      - TOSS_SECRET_KEY=${TOSS_SECRET_KEY}
      - PORTONE_V2_SECRET=${PORTONE_V2_SECRET}
      - KAKAO_REST_API_KEY=${KAKAO_REST_API_KEY}
      - GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
      - GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET}
      - SPRING_DATASOURCE_URL=jdbc:mariadb://mariadb:3306/urmole?useSSL=false&serverTimezone=Asia/Seoul
      - SPRING_DATA_REDIS_HOST=redis
      - SPRING_KAFKA_BOOTSTRAP_SERVERS=${KAFKA_BOOTSTRAP_SERVERS}
      - APP_FRONTEND_URL=${APP_FRONTEND_URL:-http://localhost:5173}
      - TZ=Asia/Seoul
    depends_on:
      mariadb:
        condition: service_started
      redis:
        condition: service_started
      kafka:
        condition: service_healthy
    restart: unless-stopped
    volumes:
      - ../images:/app/images
    networks:
      - urmole-network

  app-2:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: urmole-app-2
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - DB_PASSWORD=urmole123
      - MAIL_USERNAME=${MAIL_USERNAME}
      - MAIL_PASSWORD=${MAIL_PASSWORD}
      - TOSS_CLIENT_KEY=${TOSS_CLIENT_KEY}
      - TOSS_SECRET_KEY=${TOSS_SECRET_KEY}
      - PORTONE_V2_SECRET=${PORTONE_V2_SECRET}
      - KAKAO_REST_API_KEY=${KAKAO_REST_API_KEY}
      - GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
      - GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET}
      - SPRING_DATASOURCE_URL=jdbc:mariadb://mariadb:3306/urmole?useSSL=false&serverTimezone=Asia/Seoul
      - SPRING_DATA_REDIS_HOST=redis
      - SPRING_KAFKA_BOOTSTRAP_SERVERS=${KAFKA_BOOTSTRAP_SERVERS}
      - APP_FRONTEND_URL=${APP_FRONTEND_URL:-http://localhost:5173}
      - TZ=Asia/Seoul
    depends_on:
      mariadb:
        condition: service_started
      redis:
        condition: service_started
      kafka:
        condition: service_healthy
    restart: unless-stopped
    volumes:
      - ../images:/app/images
    networks:
      - urmole-network

  nginx:
    image: nginx:alpine
    container_name: urmole-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d/app.conf:/etc/nginx/conf.d/app.conf:ro
      - ./certbot/conf:/etc/letsencrypt:ro
      - ./certbot/www:/var/www/certbot:ro
      - ../images:/app/images:ro
    depends_on:
      - app-1
      - app-2
    restart: unless-stopped
    networks:
      - urmole-network

  certbot:
    image: certbot/certbot
    container_name: urmole-certbot
    volumes:
      - ./certbot/conf:/etc/letsencrypt
      - ./certbot/www:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h & wait $${!}; done;'"
    networks:
      - urmole-network

  mariadb:
    image: mariadb:11.4
    container_name: urmole-mariadb
    ports:
      - "3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: root123
      MYSQL_DATABASE: urmole
      MYSQL_USER: urmole
      MYSQL_PASSWORD: urmole123
      TZ: Asia/Seoul
    volumes:
      - mariadb-data:/var/lib/mysql
    restart: unless-stopped
    networks:
      - urmole-network

  redis:
    image: redis:7-alpine
    container_name: urmole-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    restart: unless-stopped
    networks:
      - urmole-network
    command: redis-server --appendonly yes

  kafka:
    image: apache/kafka:3.7.0
    container_name: urmole-kafka
    ports:
      - "9092:9092"
      - "9093:9093"
    environment:
      KAFKA_NODE_ID: 0
      KAFKA_PROCESS_ROLES: controller,broker
      KAFKA_CONTROLLER_QUORUM_VOTERS: 0@urmole-kafka:9093
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://urmole-kafka:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: true
      KAFKA_LOG_DIRS: /var/lib/kafka/data
      TZ: Asia/Seoul
    volumes:
      - kafka-data:/var/lib/kafka/data
    restart: unless-stopped
    networks:
      - urmole-network
    healthcheck:
      test: ["CMD", "/opt/kafka/bin/kafka-topics.sh", "--bootstrap-server", "localhost:9092", "--list"]
      interval: 10s
      timeout: 10s
      retries: 5
      start_period: 30s

  kafka-ui:
    image: provectuslabs/kafka-ui:latest
    container_name: urmole-kafka-ui
    ports:
      - "8081:8080"
    environment:
      KAFKA_CLUSTERS_0_NAME: urmole-cluster
      KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: urmole-kafka:9092
      TZ: Asia/Seoul
    restart: unless-stopped
    networks:
      - urmole-network
    depends_on:
      kafka:
        condition: service_healthy

volumes:
  mariadb-data:
  redis-data:
  kafka-data:

networks:
  urmole-network:
    driver: bridge
```

- [ ] **Step 2: 커밋**

```bash
git add urmole/docker-compose.yml
git commit -m "feat: add nginx load balancer with dual Spring Boot instances"
```

---

### Task 4: .env 파일 업데이트

**Files:**
- Modify: `urmole/.env`
- Modify: `urmole/.env.example`

- [ ] **Step 1: .env에 DOMAIN, EMAIL 추가**

`.env` 파일 끝에 추가:

```
# Nginx / SSL Configuration
DOMAIN=your-domain.com
EMAIL=your-email@example.com
```

- [ ] **Step 2: .env.example에도 동일하게 추가**

`.env.example` 파일 끝에 추가:

```
# Nginx / SSL Configuration
DOMAIN=your-domain.com
EMAIL=your-email@example.com
```

- [ ] **Step 3: 커밋**

```bash
git add urmole/.env urmole/.env.example
git commit -m "feat: add DOMAIN and EMAIL env vars for nginx/ssl"
```

---

### Task 5: Nginx 설정 템플릿화 (envsubst 적용)

`app.conf`에 `${DOMAIN}` 변수가 있으므로, Nginx 시작 시 환경변수를 치환하는 entrypoint가 필요하다.

**Files:**
- Create: `urmole/nginx/entrypoint.sh`

- [ ] **Step 1: entrypoint.sh 작성**

```bash
#!/bin/sh

# .env 파일에서 DOMAIN 읽어와서 nginx 템플릿 치환
set -a
. /env/.env
set +a

envsubst '${DOMAIN}' < /etc/nginx/conf.d/app.conf.template > /etc/nginx/conf.d/app.conf

exec nginx -g 'daemon off;'
```

- [ ] **Step 2: 실행 권한 부여**

```bash
chmod +x urmole/nginx/entrypoint.sh
```

- [ ] **Step 3: app.conf를 템플릿으로 이름 변경**

`urmole/nginx/conf.d/app.conf` → `urmole/nginx/conf.d/app.conf.template`

- [ ] **Step 4: docker-compose.yml의 nginx 서비스 수정**

nginx 서비스의 volumes와 entrypoint를 업데이트:

```yaml
  nginx:
    image: nginx:alpine
    container_name: urmole-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d/app.conf.template:/etc/nginx/conf.d/app.conf.template:ro
      - ./nginx/entrypoint.sh:/entrypoint.sh:ro
      - ./.env:/env/.env:ro
      - ./certbot/conf:/etc/letsencrypt:ro
      - ./certbot/www:/var/www/certbot:ro
      - ../images:/app/images:ro
    entrypoint: ["/entrypoint.sh"]
    depends_on:
      - app-1
      - app-2
    restart: unless-stopped
    networks:
      - urmole-network
```

- [ ] **Step 5: 커밋**

```bash
git add urmole/nginx/entrypoint.sh urmole/nginx/conf.d/app.conf.template urmole/docker-compose.yml
git commit -m "feat: add nginx envsubst entrypoint for domain templating"
```

---

### Task 6: certbot 디렉토리 및 초기 설정

- [ ] **Step 1: certbot 디렉토리 생성**

```bash
mkdir -p urmole/certbot/conf urmole/certbot/www
```

- [ ] **Step 2: .gitkeep 생성 (빈 디렉토리 유지)**

```bash
touch urmole/certbot/conf/.gitkeep urmole/certbot/www/.gitkeep
```

- [ ] **Step 3: certbot 데이터 .gitignore 추가**

`urmole/.gitignore` 또는 프로젝트 루트 `.gitignore`에 추가:

```
# Certbot certificates (sensitive)
urmole/certbot/conf/live/
urmole/certbot/conf/renewal/
urmole/certbot/conf/archive/
```

- [ ] **Step 4: 커밋**

```bash
git add urmole/certbot/ .gitignore
git commit -m "feat: add certbot directories and gitignore"
```

---

## 실행 가이드

### 로컬 개발 (SSL 없이)

```bash
cd urmole
docker compose up -d
```

### 프로덕션 (SSL 적용)

```bash
cd urmole
# 1. .env에 DOMAIN, EMAIL 설정
# 2. 전체 서비스 시작
docker compose up -d
# 3. SSL 인증서 발급
./init-letsencrypt.sh
# 4. Nginx 리로드
docker compose exec nginx nginx -s reload
```
