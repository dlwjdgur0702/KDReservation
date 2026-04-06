# DotEnv 구현 설계

## 개요
Spring Boot 백엔드 프로젝트에서 민감 정보를 `.env` 파일로 외부화하여 보안을 강화하고 환경별 설정을 용이하게 한다.

## 아키텍처

```
.env 파일 → DotEnvConfig → System Properties → Spring Boot Environment → application.properties
```

## 구성 요소

### 1. DotEnvConfig
- **위치**: `urmole/src/main/java/com/team_tree/urmole/global/config/DotEnvConfig.java`
- **역할**: 애플리케이션 시작 시 `.env` 파일 로드 및 시스템 속성 등록
- **특징**: `@Configuration` 애너테이션, static 블록에서 초기화

### 2. .env 파일
- **위치**: `urmole/.env`
- **내용**: 민감 정보만 저장 (SCREAMING_SNAKE_CASE)

### 3. application.properties
- **위치**: `urmole/src/main/resources/application.properties`
- **변경**: `${VARIABLE_NAME}` 형식으로 환경 변수 참조

### 4. .gitignore
- **변경**: `.env` 파일 추가

## 외부화할 항목

| 변수명 | 설명 | 기존 값 |
|--------|------|--------|
| `DB_PASSWORD` | MariaDB 비밀번호 | `urmole123` |
| `MAIL_PASSWORD` | Gmail 앱 비밀번호 | `tdpq gqvk zqee eznk` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 시크릿 | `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` |

## 데이터 흐름

1. 애플리케이션 시작 → Spring이 `DotEnvConfig` 로드
2. static 블록 실행 → `.env` 파일을 읽고 시스템 속성에 등록
3. `application.properties` 로드 → `${VARIABLE_NAME}`을 실제 값으로 치환
4. Bean 생성 → 환경 변수가 주입된 상태로 빈 생성

## 오류 처리

- **.env 파일 누락**: `ignoreIfMissing()` 적용, 에러 없이 진행
- **파일 형식 오류**: `ignoreIfMalformed()` 주석 처리 (필요 시 해제)

## 의존성

이미 `build.gradle`에 추가됨:
```gradle
implementation 'io.github.cdimascio:dotenv-java:3.2.0'
```

## 디렉토리 구조

```
urmole/
├── .env                    (신규)
├── .gitignore              (수정: .env 추가)
├── build.gradle            (변경 없음)
└── src/main/
    ├── resources/
    │   └── application.properties   (수정: ${...} 참조)
    └── java/.../global/config/
        └── DotEnvConfig.java        (수정: @Configuration 활성화)
```

## .env 파일 예시

```env
# Database
DB_PASSWORD=urmole123

# Mail
MAIL_PASSWORD=tdpq_gqvk_zqee_eznk

# OAuth
GOOGLE_CLIENT_SECRET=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
```

## application.properties 변경 예시

```properties
# 변경 전
spring.datasource.password=urmole123
spring.mail.password=tdpq gqvk zqee eznk
GOOGLE_CLIENT_SECRET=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

# 변경 후
spring.datasource.password=${DB_PASSWORD}
spring.mail.password=${MAIL_PASSWORD}
GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET}
```
