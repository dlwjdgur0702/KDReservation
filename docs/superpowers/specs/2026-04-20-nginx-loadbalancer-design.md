# Nginx Load Balancer + SSL Design

## Overview

Spring Boot 앱 앞에 Nginx 리버스 프록시를 두고, 2개의 앱 인스턴스로 라운드로빈 로드밸런싱을 적용한다. Let's Encrypt를 통한 자동 SSL 인증서 발급/갱신을 포함한다.

## Architecture

```
Client → Nginx (80/443) → app-1:8080 (round-robin)
                           → app-2:8080 (round-robin)

Certbot container: 정기적 인증서 갱신
```

## Docker Compose Changes

- 기존 `app` → `app-1`, `app-2` 로 복제 (각각 독립 컨테이너)
- `nginx` 서비스 추가 (공식 `nginx:alpine` 이미지)
- `certbot` 서비스 추가 (공식 `certbot/certbot` 이미지)
- `app-1`, `app-2`의 `ports` 노출 제거 (nginx만 외부 포트 노출)
- `.env` 에 `DOMAIN`, `EMAIL` 변수 추가

## Nginx Configuration

- upstream 블록에서 `app-1:8080`, `app-2:8080` 라운드로빈
- `proxy_set_header` 로 클라이언트 IP, Host, X-Forwarded-* 헤더 전달
- WebSocket 지원 (Upgrade 헤더)
- `/images` 경로 정적 파일 서빙 가능

## SSL Automation

1. 최초 실행 시 HTTP만 활성화된 상태로 시작
2. `certbot` 컨테이너가 Let's Encrypt에서 인증서 발급
3. 발급 완료 후 Nginx 리로드 → HTTPS 활성화
4. certbot이 12시간마다 체크, 만료 30일 전 자동 갱신

## File Structure

```
urmole/
├── nginx/
│   └── nginx.conf
├── certbot/
│   ├── conf/     (인증서 저장)
│   └── www/      (ACME challenge)
├── docker-compose.yml
└── .env          (DOMAIN, EMAIL 추가)
```

## .env Additions

```
DOMAIN=your-domain.com
EMAIL=your-email@example.com
```

## Health Check & Error Handling

- Spring Boot Actuator `/actuator/health` 기반 passive health check
- Nginx `max_fails=2`, `fail_timeout=30s` 로 장애 인스턴스 자동 제외
- Redis 기반 세션 클러스터링은 이미 설정되어 있어 추가 작업 불필요
- 502/503 에러 시 간단한 maintenance 페이지 반환

## Approach

공식 Nginx + 공식 Certbot 컨테이너 분리 방식 (안정적이고 널리 사용됨)
