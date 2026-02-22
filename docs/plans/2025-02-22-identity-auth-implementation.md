# Identity Context Authentication Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** B2B2C Welfare Mall System의 JWT 기반 인증 기능 구현 (로그인, 로그아웃, 토큰 갱신)

**Architecture:** DDD 바운디드 컨텍스트 구조 (Identity Context), Spring Security + JWT, Redis에 리프레시 토큰 저장

**Tech Stack:** Spring Boot 4.1.0, Spring Security, jjwt 0.12.6, MariaDB 11.4, Redis 7.2, Flyway

---

## Task 1: Docker Compose 설정

**Files:**
- Create: `docker-compose.yml`

**Step 1: docker-compose.yml 파일 생성**

```yaml
services:
  mariadb:
    image: mariadb:11.4
    container_name: welfare-mariadb
    environment:
      MYSQL_ROOT_PASSWORD: root1234
      MYSQL_DATABASE: welfare_mall
      MYSQL_USER: welfare
      MYSQL_PASSWORD: welfare123
    ports:
      - "3306:3306"
    volumes:
      - mariadb-data:/var/lib/mysql
    networks:
      - welfare-network

  redis:
    image: redis:7.2-alpine
    container_name: welfare-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - welfare-network

volumes:
  mariadb-data:
  redis-data:

networks:
  welfare-network:
    driver: bridge
```

**Step 2: Docker Compose 시작**

Run: `docker-compose up -d`
Expected: mariadb, redis 컨테이너 실행 중

**Step 3: 컨테이너 상태 확인**

Run: `docker-compose ps`
Expected: 두 컨테이너 모두 Up 상태

**Step 4: Commit**

```bash
git add docker-compose.yml
git commit -m "chore: add docker-compose with mariadb and redis"
```

---

## Task 2: build.gradle 의존성 추가

**Files:**
- Modify: `build.gradle`

**Step 1: 의존성 추가**

```groovy
dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-data-jpa'
    implementation 'org.springframework.boot:spring-boot-starter-security'
    implementation 'org.springframework.boot:spring-boot-starter-webmvc'

    // JWT
    implementation 'io.jsonwebtoken:jjwt-api:0.12.6'
    runtimeOnly 'io.jsonwebtoken:jjwt-impl:0.12.6'
    runtimeOnly 'io.jsonwebtoken:jjwt-jackson:0.12.6'

    // Redis
    implementation 'org.springframework.boot:spring-boot-starter-data-redis'

    // Flyway
    implementation 'org.flywaydb:flyway-core'
    implementation 'org.flywaydb:flyway-mariadb'

    // Validation
    implementation 'org.springframework.boot:spring-boot-starter-validation'

    compileOnly 'org.projectlombok:lombok'
    developmentOnly 'org.springframework.boot:spring-boot-devtools'
    runtimeOnly 'org.mariadb.jdbc:mariadb-java-client'
    annotationProcessor 'org.projectlombok:lombok'

    testImplementation 'org.springframework.boot:spring-boot-starter-data-jpa-test'
    testImplementation 'org.springframework.boot:spring-boot-starter-security-test'
    testImplementation 'org.springframework.boot:spring-boot-starter-webmvc-test'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}
```

**Step 2: Gradle 의존성 새로고침**

Run: `./gradlew build --refresh-dependencies`
Expected: BUILD SUCCESSFUL

**Step 3: Commit**

```bash
git add build.gradle
git commit -m "deps: add jwt, redis, flyway, validation dependencies"
```

---

## Task 3: application.yml 설정

**Files:**
- Create: `src/main/resources/application.yml`
- Delete: `src/main/resources/application.properties`

**Step 1: application.yml 생성**

```yaml
spring:
  application:
    name: urmole

  datasource:
    url: jdbc:mariadb://localhost:3306/welfare_mall
    username: welfare
    password: welfare123
    driver-class-name: org.mariadb.jdbc.Driver

  jpa:
    hibernate:
      ddl-auto: validate
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MariaDBDialect
        format_sql: true
    show-sql: true

  data:
    redis:
      host: localhost
      port: 6379

  flyway:
    enabled: true
    locations: classpath:db/migration

jwt:
  secret: ${JWT_SECRET:your-secret-key-must-be-at-least-32-characters-long-for-hs256}
  access-token-expiration: 3600000

logging:
  level:
    com.team_tree.urmole: DEBUG
    org.springframework.security: DEBUG
```

**Step 2: 기존 application.properties 삭제**

Run: `rm src/main/resources/application.properties`

**Step 3: Commit**

```bash
git add src/main/resources/
git commit -m "config: add application.yml with datasource and jwt config"
```

---

## Task 4: Flyway 마이그레이션 스크립트

**Files:**
- Create: `src/main/resources/db/migration/V1__Create_Role_Table.sql`
- Create: `src/main/resources/db/migration/V2__Create_User_Table.sql`
- Create: `src/main/resources/db/migration/V3__Insert_Initial_Roles.sql`

**Step 1: Role 테이블 생성**

```sql
-- V1__Create_Role_Table.sql
CREATE TABLE IF NOT EXISTS roles (
    id CHAR(36) PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    created_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Step 2: User 테이블 생성**

```sql
-- V2__Create_User_Table.sql
CREATE TABLE IF NOT EXISTS users (
    id CHAR(36) PRIMARY KEY,
    employee_id CHAR(36) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id CHAR(36) NOT NULL,
    last_login_at DATETIME,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_users_email (email),
    INDEX idx_users_employee_id (employee_id),
    FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Step 3: 초기 Role 데이터 삽입**

```sql
-- V3__Insert_Initial_Roles.sql
INSERT INTO roles (id, code, name, description, created_at) VALUES
('00000000-0000-0000-0000-000000000001', 'SUPER_ADMIN', '최고 관리자', '플랫폼 전체 관리', NOW()),
('00000000-0000-0000-0000-000000000002', 'COMPANY_ADMIN', '회사 관리자', '회사 조직/직원 관리', NOW()),
('00000000-0000-0000-0000-000000000003', 'DEPT_ADMIN', '부서 관리자', '부서 직원 관리', NOW()),
('00000000-0000-0000-0000-000000000004', 'EMPLOYEE', '직원', '일반 사용자', NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description);
```

**Step 4: 애플리케이션 시작으로 Flyway 마이그레이션 확인**

Run: `./gradlew bootRun`
Expected: 마이그레이션 성공 로그 확인

**Step 5: DB 테이블 생성 확인**

Run: `docker exec -it welfare-mariadb mariadb -u welfare -pwelfare123 welfare_mall -e "SHOW TABLES;"`
Expected: roles, users, flyway_schema_history 테이블 존재

**Step 6: Commit**

```bash
git add src/main/resources/db/migration/
git commit -m "db: add flyway migrations for roles and users tables"
```

---

## Task 5: 도메인 엔티티 - Role

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/domain/Role.java`

**Step 1: Role 엔티티 생성**

```java
package com.team_tree.urmole.identity.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "roles")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Role {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "code", nullable = false, unique = true, length = 50)
    private String code;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public static Role create(String code, String name, String description) {
        Role role = new Role();
        role.id = UUID.randomUUID();
        role.code = code;
        role.name = name;
        role.description = description;
        role.createdAt = LocalDateTime.now();
        return role;
    }
}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/domain/Role.java
git commit -m "feat: add Role entity"
```

---

## Task 6: 도메인 엔티티 - User

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/domain/User.java`

**Step 1: User 엔티티 생성**

```java
package com.team_tree.urmole.identity.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "users", indexes = {
    @Index(name = "idx_users_email", columnList = "email"),
    @Index(name = "idx_users_employee_id", columnList = "employee_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "employee_id", nullable = false)
    private UUID employeeId;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password", nullable = false)
    private String password;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public static User create(UUID employeeId, String email,
                              String encodedPassword, Role role) {
        User user = new User();
        user.id = UUID.randomUUID();
        user.employeeId = employeeId;
        user.email = email;
        user.password = encodedPassword;
        user.role = role;
        user.createdAt = LocalDateTime.now();
        user.updatedAt = LocalDateTime.now();
        return user;
    }

    public void updateLastLoginAt() {
        this.lastLoginAt = LocalDateTime.now();
    }

    public void updatePassword(String encodedPassword) {
        this.password = encodedPassword;
        this.updatedAt = LocalDateTime.now();
    }

    public String getName() {
        // TODO: Employee와 조인 후 구현
        return "사용자"; // 임시 반환
    }
}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/domain/User.java
git commit -m "feat: add User entity"
```

---

## Task 7: 도메인 - RefreshToken, AuthException

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/domain/RefreshToken.java`
- Create: `src/main/java/com/team_tree/urmole/identity/domain/AuthException.java`

**Step 1: RefreshToken 도메인 객체 생성**

```java
package com.team_tree.urmole.identity.domain;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class RefreshToken {
    private final String token;
    private final UUID userId;
    private final LocalDateTime expiresAt;

    public boolean isExpired() {
        return LocalDateTime.now().isAfter(expiresAt);
    }
}
```

**Step 2: AuthException 생성**

```java
package com.team_tree.urmole.identity.domain;

public class AuthException extends RuntimeException {
    public AuthException(String message) {
        super(message);
    }
}
```

**Step 3: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/domain/
git commit -m "feat: add RefreshToken and AuthException"
```

---

## Task 8: Infrastructure - Repository

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/infrastructure/RoleRepository.java`
- Create: `src/main/java/com/team_tree/urmole/identity/infrastructure/UserRepository.java`
- Create: `src/main/java/com/team_tree/urmole/identity/infrastructure/RefreshTokenRepository.java`

**Step 1: Repository 인터페이스 생성**

```java
// RoleRepository.java
package com.team_tree.urmole.identity.infrastructure;

import com.team_tree.urmole.identity.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoleRepository extends JpaRepository<Role, UUID> {
    Optional<Role> findByCode(String code);
}

// UserRepository.java
package com.team_tree.urmole.identity.infrastructure;

import com.team_tree.urmole.identity.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}

// RefreshTokenRepository.java
package com.team_tree.urmole.identity.infrastructure;

import com.team_tree.urmole.identity.domain.RefreshToken;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends CrudRepository<RefreshToken, String> {
    Optional<RefreshToken> findById(String token);
    void deleteById(String token);
}
```

**Step 2: Redis 설정 추가**

```java
// src/main/java/com/team_tree/urmole/infrastructure/config/RedisConfig.java
package com.team_tree.urmole.infrastructure.config;

import com.team_tree.urmole.identity.domain.RefreshToken;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisTemplate<String, RefreshToken> refreshTokenRedisTemplate(
            RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, RefreshToken> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        return template;
    }
}
```

**Step 3: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/infrastructure/
git commit -m "feat: add repositories and redis config"
```

---

## Task 9: JwtTokenProvider

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/domain/JwtTokenProvider.java`

**Step 1: JwtTokenProvider 생성**

```java
package com.team_tree.urmole.identity.domain;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

@Slf4j
@Component
public class JwtTokenProvider {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.access-token-expiration:3600000}")
    private long accessTokenExpiration;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateAccessToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + accessTokenExpiration);

        return Jwts.builder()
            .subject(user.getId().toString())
            .claim("email", user.getEmail())
            .claim("role", user.getRole().getCode())
            .claim("employeeId", user.getEmployeeId().toString())
            .issuedAt(now)
            .expiration(expiryDate)
            .signWith(getSigningKey())
            .compact();
    }

    public String generateRefreshToken() {
        return UUID.randomUUID().toString();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.error("Invalid JWT token: {}", e.getMessage());
            return false;
        }
    }

    public UUID getUserId(String token) {
        Claims claims = Jwts.parser()
            .verifyWith(getSigningKey())
            .build()
            .parseSignedClaims(token)
            .getPayload();
        return UUID.fromString(claims.getSubject());
    }
}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/domain/JwtTokenProvider.java
git commit -m "feat: add JwtTokenProvider"
```

---

## Task 10: Application - DTO

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/application/dto/LoginRequest.java`
- Create: `src/main/java/com/team_tree/urmole/identity/application/dto/LoginResponse.java`
- Create: `src/main/java/com/team_tree/urmole/identity/application/dto/UserInfo.java`
- Create: `src/main/java/com/team_tree/urmole/identity/application/dto/RefreshRequest.java`
- Create: `src/main/java/com/team_tree/urmole/identity/application/dto/RefreshResponse.java`

**Step 1: DTO 생성**

```java
// LoginRequest.java
package com.team_tree.urmole.identity.application.dto;

public record LoginRequest(
    String email,
    String password
) {}

// LoginResponse.java
package com.team_tree.urmole.identity.application.dto;

public record LoginResponse(
    String accessToken,
    String refreshToken,
    UserInfo user
) {}

// UserInfo.java
package com.team_tree.urmole.identity.application.dto;

import com.team_tree.urmole.identity.domain.User;

public record UserInfo(
    UUID id,
    String email,
    String name,
    String roleCode,
    String roleName
) {
    public static UserInfo from(User user) {
        return new UserInfo(
            user.getId(),
            user.getEmail(),
            user.getName(),
            user.getRole().getCode(),
            user.getRole().getName()
        );
    }
}

// RefreshRequest.java
package com.team_tree.urmole.identity.application.dto;

public record RefreshRequest(
    String refreshToken
) {}

// RefreshResponse.java
package com.team_tree.urmole.identity.application.dto;

public record RefreshResponse(
    String accessToken
) {}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/application/dto/
git commit -m "feat: add auth DTOs"
```

---

## Task 11: Application - AuthService

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/application/AuthService.java`

**Step 1: AuthService 생성**

```java
package com.team_tree.urmole.identity.application;

import com.team_tree.urmole.identity.application.dto.*;
import com.team_tree.urmole.identity.domain.*;
import com.team_tree.urmole.identity.infrastructure.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    private static final long REFRESH_TOKEN_DAYS = 7;

    @Transactional
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
            .orElseThrow(() -> new AuthException("이메일 또는 비밀번호가 일치하지 않습니다."));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new AuthException("이메일 또는 비밀번호가 일치하지 않습니다.");
        }

        user.updateLastLoginAt();
        userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = jwtTokenProvider.generateRefreshToken();

        RefreshToken token = new RefreshToken(
            refreshToken,
            user.getId(),
            LocalDateTime.now().plusDays(REFRESH_TOKEN_DAYS)
        );
        refreshTokenRepository.save(token);

        UserInfo userInfo = UserInfo.from(user);
        return new LoginResponse(accessToken, refreshToken, userInfo);
    }

    @Transactional
    public void logout(String refreshToken) {
        refreshTokenRepository.deleteById(refreshToken);
    }

    @Transactional(readOnly = true)
    public RefreshResponse refresh(RefreshRequest request) {
        RefreshToken token = refreshTokenRepository.findById(request.refreshToken())
            .orElseThrow(() -> new AuthException("유효하지 않은 리프레시 토큰입니다."));

        if (token.isExpired()) {
            refreshTokenRepository.deleteById(request.refreshToken());
            throw new AuthException("리프레시 토큰이 만료되었습니다.");
        }

        User user = userRepository.findById(token.userId())
            .orElseThrow(() -> new AuthException("사용자를 찾을 수 없습니다."));

        String newAccessToken = jwtTokenProvider.generateAccessToken(user);
        return new RefreshResponse(newAccessToken);
    }

    @Transactional(readOnly = true)
    public UserInfo me(UUID userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException("사용자를 찾을 수 없습니다."));
        return UserInfo.from(user);
    }
}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/application/AuthService.java
git commit -m "feat: add AuthService"
```

---

## Task 12: Infrastructure - JwtAuthenticationFilter

**Files:**
- Create: `src/main/java/com/team_tree/urmole/infrastructure/security/JwtAuthenticationFilter.java`

**Step 1: JwtAuthenticationFilter 생성**

```java
package com.team_tree.urmole.infrastructure.security;

import com.team_tree.urmole.identity.domain.JwtTokenProvider;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String token = extractToken(request);

        if (StringUtils.hasText(token) && jwtTokenProvider.validateToken(token)) {
            UUID userId = jwtTokenProvider.getUserId(token);

            UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                    userId,
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
                );

            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }

    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/infrastructure/security/JwtAuthenticationFilter.java
git commit -m "feat: add JwtAuthenticationFilter"
```

---

## Task 13: Infrastructure - SecurityConfig

**Files:**
- Create: `src/main/java/com/team_tree/urmole/infrastructure/config/SecurityConfig.java`

**Step 1: SecurityConfig 생성**

```java
package com.team_tree.urmole.infrastructure.config;

import com.team_tree.urmole.identity.domain.JwtTokenProvider;
import com.team_tree.urmole.infrastructure.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtTokenProvider jwtTokenProvider;

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter(jwtTokenProvider);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter(),
                UsernamePasswordAuthenticationFilter.class);

        return http;
    }
}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/infrastructure/config/SecurityConfig.java
git commit -m "feat: add SecurityConfig"
```

---

## Task 14: Interfaces - AuthController

**Files:**
- Create: `src/main/java/com/team_tree/urmole/identity/interfaces/AuthController.java`
- Create: `src/main/java/com/team_tree/urmole/identity/interfaces/RestResponse.java`

**Step 1: RestResponse 생성**

```java
package com.team_tree.urmole.identity.interfaces;

public record RestResponse<T> {
    boolean success;
    T data;
    String message;

    public static <T> RestResponse<T> success(T data) {
        return new RestResponse<>(true, data, null);
    }

    public static <T> RestResponse<T> error(String message) {
        return new RestResponse<>(false, null, message);
    }
}
```

**Step 2: AuthController 생성**

```java
package com.team_tree.urmole.identity.interfaces;

import com.team_tree.urmole.identity.application.AuthService;
import com.team_tree.urmole.identity.application.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<RestResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(RestResponse.success(response));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader("Authorization") String authHeader) {
        // TODO: 리프레시 토큰 추출 로직 필요
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/refresh")
    public ResponseEntity<RestResponse<RefreshResponse>> refresh(
            @Valid @RequestBody RefreshRequest request) {
        RefreshResponse response = authService.refresh(request);
        return ResponseEntity.ok(RestResponse.success(response));
    }

    @GetMapping("/me")
    public ResponseEntity<RestResponse<UserInfo>> me(
            @RequestHeader("Authorization") String authHeader) {
        // TODO: 토큰에서 userId 추출
        // 임시로 UUID 사용
        UUID userId = UUID.randomUUID();
        UserInfo response = authService.me(userId);
        return ResponseEntity.ok(RestResponse.success(response));
    }
}
```

**Step 3: Commit**

```bash
git add src/main/java/com/team_tree/urmole/identity/interfaces/
git commit -m "feat: add AuthController"
```

---

## Task 15: 전역 예외 처리

**Files:**
- Create: `src/main/java/com/team_tree/urmole/infrastructure/config/GlobalExceptionHandler.java`

**Step 1: GlobalExceptionHandler 생성**

```java
package com.team_tree.urmole.infrastructure.config;

import com.team_tree.urmole.identity.domain.AuthException;
import com.team_tree.urmole.identity.interfaces.RestResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AuthException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public RestResponse<Void> handleAuthException(AuthException e) {
        return RestResponse.error(e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public RestResponse<Void> handleException(Exception e) {
        return RestResponse.error("서버 오류가 발생했습니다.");
    }
}
```

**Step 2: Commit**

```bash
git add src/main/java/com/team_tree/urmole/infrastructure/config/GlobalExceptionHandler.java
git commit -m "feat: add GlobalExceptionHandler"
```

---

## Task 16: 테스트 - AuthService 단위 테스트

**Files:**
- Create: `src/test/java/com/team_tree/urmole/identity/application/AuthServiceTest.java`

**Step 1: AuthServiceTest 생성**

```java
package com.team_tree.urmole.identity.application;

import com.team_tree.urmole.identity.application.dto.*;
import com.team_tree.urmole.identity.domain.*;
import com.team_tree.urmole.identity.infrastructure.*;
import org.junit.jupiter.api.*;
import org.mockito.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.*;

@DisplayName("AuthService 테스트")
class AuthServiceTest {

    private AuthService authService;
    private UserRepository userRepository = mock(UserRepository.class);
    private RoleRepository roleRepository = mock(RoleRepository.class);
    private RefreshTokenRepository refreshTokenRepository = mock(RefreshTokenRepository.class);
    private JwtTokenProvider jwtTokenProvider = mock(JwtTokenProvider.class);
    private PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    private User testUser;
    private Role testRole;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
            userRepository, roleRepository,
            refreshTokenRepository, jwtTokenProvider, passwordEncoder
        );

        testRole = Role.create("EMPLOYEE", "직원", "일반 사용자");
        testUser = User.create(
            UUID.randomUUID(),
            "test@example.com",
            passwordEncoder.encode("password123"),
            testRole
        );
    }

    @Test
    @DisplayName("로그인 - 성공")
    void loginSuccess() {
        // given
        LoginRequest request = new LoginRequest("test@example.com", "password123");
        given(userRepository.findByEmail("test@example.com"))
            .willReturn(Optional.of(testUser));
        given(jwtTokenProvider.generateAccessToken(any(User.class)))
            .willReturn("access-token");
        given(jwtTokenProvider.generateRefreshToken())
            .willReturn("refresh-token");

        // when
        LoginResponse response = authService.login(request);

        // then
        assertThat(response.accessToken()).isEqualTo("access-token");
        assertThat(response.refreshToken()).isEqualTo("refresh-token");
        assertThat(response.user().email()).isEqualTo("test@example.com");
    }

    @Test
    @DisplayName("로그인 - 존재하지 않는 이메일")
    void loginFail_EmailNotFound() {
        // given
        LoginRequest request = new LoginRequest("notfound@example.com", "password123");
        given(userRepository.findByEmail("notfound@example.com"))
            .willReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> authService.login(request))
            .isInstanceOf(AuthException.class)
            .hasMessage("이메일 또는 비밀번호가 일치하지 않습니다.");
    }

    @Test
    @DisplayName("로그인 - 잘못된 비밀번호")
    void loginFail_InvalidPassword() {
        // given
        LoginRequest request = new LoginRequest("test@example.com", "wrongpassword");
        given(userRepository.findByEmail("test@example.com"))
            .willReturn(Optional.of(testUser));

        // when & then
        assertThatThrownBy(() -> authService.login(request))
            .isInstanceOf(AuthException.class)
            .hasMessage("이메일 또는 비밀번호가 일치하지 않습니다.");
    }

    @Test
    @DisplayName("로그아웃 - 성공")
    void logoutSuccess() {
        // given
        String refreshToken = "refresh-token";

        // when
        authService.logout(refreshToken);

        // then
        then(refreshTokenRepository).should().deleteById(refreshToken);
    }
}
```

**Step 2: 테스트 실행**

Run: `./gradlew test --tests AuthServiceTest`
Expected: 테스트 통과

**Step 3: Commit**

```bash
git add src/test/java/com/team_tree/urmole/identity/application/AuthServiceTest.java
git commit -m "test: add AuthService unit tests"
```

---

## Task 17: 테스트 데이터 생성

**Files:**
- Create: `src/test/resources/application-test.yml`

**Step 1: 테스트 설정 생성**

```yaml
spring:
  datasource:
    url: jdbc:mariadb://localhost:3306/welfare_mall
    username: welfare
    password: welfare123

  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false

  data:
    redis:
      host: localhost
      port: 6379

jwt:
  secret: test-secret-key-for-testing-purpose-only-must-be-at-least-32-characters-long
  access-token-expiration: 3600000

logging:
  level:
    com.team_tree.urmole: INFO
```

**Step 2: Commit**

```bash
git add src/test/resources/application-test.yml
git commit -m "test: add test configuration"
```

---

## Task 18: 통합 테스트

**Files:**
- Create: `src/test/java/com/team_tree/urmole/identity/interfaces/AuthControllerIntegrationTest.java`

**Step 1: 통합 테스트 생성**

```java
package com.team_tree.urmole.identity.interfaces;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.UrmoleApplication;
import com.team_tree.urmole.identity.application.dto.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.*;
import org.testcontainers.containers.MariaDBContainer;
import org.testcontainers.junit.jupiter.Container;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = UrmoleApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("인증 API 통합 테스트")
class AuthControllerIntegrationTest {

    @Container
    static MariaDBContainer<?> mariadb = new MariaDBContainer<>("mariadb:11.4")
        .withDatabaseName("welfare_mall")
        .withUsername("welfare")
        .withPassword("welfare123");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/auth/login - 로그인 성공 (테스트 사용자 필요)")
    void loginSuccess() throws Exception {
        // TODO: 테스트용 사용자 데이터 생성 필요
        LoginRequest request = new LoginRequest("test@example.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.accessToken").exists())
            .andExpect(jsonPath("$.data.refreshToken").exists());
    }

    @Test
    @DisplayName("POST /api/auth/login - 실패 (잘못된 비밀번호)")
    void loginFail() throws Exception {
        LoginRequest request = new LoginRequest("test@example.com", "wrongpassword");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.success").value(false));
    }
}
```

**Step 2: Testcontainers 의존성 추가 (build.gradle)**

```groovy
// testImplementation에 추가
testImplementation 'org.testcontainers:testcontainers:1.19.8'
testImplementation 'org.testcontainers:mariadb:1.19.8'
```

**Step 3: Commit**

```bash
git add build.gradle src/test/java/com/team_tree/urmole/identity/interfaces/AuthControllerIntegrationTest.java
git commit -m "test: add integration tests with testcontainers"
```

---

## Task 19: 최종 테스트 및 검증

**Step 1: 전체 테스트 실행**

Run: `./gradlew test`
Expected: 모든 테스트 통과

**Step 2: 애플리케이션 시작**

Run: `./gradlew bootRun`
Expected: 애플리케이션 정상 시작, 포트 8080에서 리스닝

**Step 3: API 직접 테스트**

```bash
# 로그인 시도
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

Expected: 토큰이 포함된 응답

**Step 4: 커밋 및 완료**

```bash
git add .
git commit -m "test: complete authentication implementation and verification"
```

---

## 완료 체크리스트

- [ ] Docker Compose로 MariaDB, Redis 실행 중
- [ ] Flyway 마이그레이션 완료 (테이블 생성)
- [ ] Role, User 엔티티 구현 완료
- [ ] Repository 구현 완료
- [ ] JwtTokenProvider 구현 완료
- [ ] AuthService 구현 완료
- [ ] Spring Security 설정 완료
- [ ] AuthController 구현 완료
- [ ] 단위 테스트 통과
- [ ] 통합 테스트 통과
- [ ] 로그인 API 동작 확인

---

## 참고 문서

- [PRD](../../../PRD.md) - 전체 제품 요구사항
- [설계 문서](./2025-02-22-identity-auth-design.md) - 상세 설계
