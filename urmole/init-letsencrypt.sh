#!/bin/bash

# Let's Encrypt 초기 인증서 발급 스크립트
# 사용법: ./init-letsencrypt.sh

set -e

if ! command -v docker &> /dev/null; then
    echo "Error: docker is not installed."
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    echo "Error: docker compose is not installed."
    exit 1
fi

# .env에서 도메인/이메일 읽기
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
set -a
source "$SCRIPT_DIR/.env"
set +a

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
mkdir -p "$SCRIPT_DIR/certbot/conf/live/$DOMAIN"
mkdir -p "$SCRIPT_DIR/certbot/www"

# 더미 인증서로 Nginx 시작 (첫 발급용)
echo "=== 임시 자체서명 인증서 생성 ==="
openssl req -x509 -nodes -newkey rsa:4096 \
    -days 1 \
    -keyout "$SCRIPT_DIR/certbot/conf/live/$DOMAIN/privkey.pem" \
    -out "$SCRIPT_DIR/certbot/conf/live/$DOMAIN/fullchain.pem" \
    -subj "/CN=localhost" 2>/dev/null

# Nginx 시작
echo "=== Nginx 시작 ==="
docker compose -f "$SCRIPT_DIR/docker-compose.yml" up -d nginx

# 인증서 발급 대기
sleep 5

# Let's Encrypt 인증서 발급
echo "=== Let's Encrypt 인증서 발급 ==="
docker compose -f "$SCRIPT_DIR/docker-compose.yml" run --rm certbot certonly \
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
docker compose -f "$SCRIPT_DIR/docker-compose.yml" exec nginx nginx -s reload

echo "=== 완료! ==="
echo "HTTPS가 활성화되었습니다: https://$DOMAIN"
