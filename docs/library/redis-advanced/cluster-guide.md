# Redis Cluster & Sentinel 심화 가이드

> **쉬운 비유:**
> - **Sentinel:** "자동 복구 시스템" - 마스터가 쓰러지면 슬레이브가 자동으로 마스터가 됩니다
> - **Cluster:** "데이터 분산 팀" - 데이터를 여러 서버에 나누어 저장합니다

---

## 1. 고가용성이란 무엇인가요?

### 💡 쉬운 비유: "한 명이 아프면 다른 사람이 대신"

```
┌─────────────────────────────────────────────────────────┐
│                  일반적인 상황 (문제 있음)              │
│                                                         │
│  [서버 1개]                                             │
│      │                                                  │
│      ▼                                                  │
│  ┌────────┐                                             │
│  │ Redis  │  ◀── 서버 다운되면?!                       │
│  └────────┘     모든 데이터 사라짐!                    │
│      ❌ 서비스 중단!                                   │
│                                                         │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                  고가용성 상황 (안전)                   │
│                                                         │
│  [마스터]           [슬레이브 1]       [슬레이브 2]    │
│      │                  │                  │            │
│      ├──────────────────┴──────────────────┘            │
│      │         데이터 동기화 (복제)                     │
│      ▼                                                  │
│  ┌────────┐                                            │
│  │Redis   │  ◀── 마스터가 쓰러지면                     │
│  │Master  │      슬레이브가 자동으로 마스터로 승격!    │
│  └────────┘                                            │
│      ✅ 서비스 계속!                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Redis Sentinel (고가용성)

### 🔍 Sentinel이란?

**Sentinel = Redis 자동 장애 복구 시스템**

- 마스터-슬레이브 구조를 모니터링
- 마스터가 다운되면 자동으로 새 마스터 선출
- 클라이언트에게 현재 마스터 정보 알림

### 아키텍처

```
┌─────────────────────────────────────────────────────────┐
│                 Sentinel 아키텍처                       │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │Sentinel 1│  │Sentinel 2│  │Sentinel 3│            │
│  │  :26379  │  │  :26380  │  │  :26381  │            │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘            │
│       │             │             │                    │
│       └─────────────┴─────────────┘                    │
│                     │ 감시 및 합의                     │
│       ┌─────────────┴─────────────┐                    │
│       ▼             ▼             ▼                    │
│  ┌────────┐   ┌────────┐   ┌────────┐                │
│  │ Master │◀──│ Slave 1│   │ Slave 2│                │
│  │ :6379  │   │ :6380  │   │ :6381  │                │
│  └────────┘   └────────┘   └────────┘                │
│       ▲                                 │                │
│       │ 쓰기                             │ 읽기          │
│       │                                 │                │
│  [클라이언트]                          [클라이언트]      │
│                                                         │
│  마스터 다운 → Sentinels 투표 → 새 마스터 선출!         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Spring Boot Sentinel 설정

**의존성 (build.gradle):**
```gradle
implementation 'org.springframework.boot:spring-boot-starter-data-redis'
implementation 'org.redisson:redisson-spring-boot-starter:3.25.0'
```

**application.yml:**
```yaml
spring:
  redis:
    sentinel:
      master: mymaster
      nodes:
        - localhost:26379
        - localhost:26380
        - localhost:26381
      password: ${REDIS_PASSWORD}
```

**Redisson Sentinel 설정:**

```java
package com.kdreservation.redis.config;

import org.redisson.Redisson;
import org.redisson.api.RedissonClient;
import org.redisson.config.Config;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class RedissonConfig {

    @Value("${spring.redis.sentinel.master}")
    private String masterName;

    @Value("${spring.redis.sentinel.nodes}")
    private List<String> sentinelNodes;

    @Value("${spring.redis.password:}")
    private String password;

    @Bean
    public RedissonClient redissonClient() {
        Config config = new Config();

        config.useSentinelServers()
                .setMasterName(masterName)
                .addSentinelAddress(sentinelNodes.stream()
                        .map(node -> "redis://" + node)
                        .toArray(String[]::new))
                .setPassword(password.isEmpty() ? null : password)
                .setDatabase(0)

                // 연결 풀 설정
                .setMasterConnectionPoolSize(64)
                .setSlaveConnectionPoolSize(64)
                .setIdleConnectionTimeout(10000)
                .setConnectTimeout(5000)
                .setTimeout(3000)

                // 재시도 설정
                .setRetryAttempts(3)
                .setRetryInterval(1500)

                // 재연결 설정
                .setReconnectionTimeout(10000)
                .setFailedSlaveReconnectionInterval(30000)
                .setFailedSlaveCheckInterval(5000);

        return Redisson.create(config);
    }
}
```

**분산 락 사용 (Sentinel 환경):**

```java
@Service
@RequiredArgsConstructor
public class DistributedLockService {

    private final RedissonClient redissonClient;

    public <T> T executeWithLock(String lockKey, long waitTime, long leaseTime,
                                  Supplier<T> action) {
        RLock lock = redissonClient.getLock(lockKey);

        try {
            // 락 획득 시도
            boolean acquired = lock.tryLock(waitTime, leaseTime, TimeUnit.SECONDS);

            if (!acquired) {
                throw new RuntimeException("락 획득 실패: " + lockKey);
            }

            // 작업 실행
            return action.get();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("락 대기 중 인터럽트", e);
        } finally {
            // 락 해제 (현재 스레드가 소유한 경우만)
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    // 사용 예시
    public void reserveSeat(Long seatId, String userId) {
        executeWithLock(
                "lock:seat:" + seatId,
                5,  // 최대 5초 대기
                10, // 10초 동안 락 유지
                () -> {
                    // 좌석 예약 로직
                    doReservation(seatId, userId);
                    return null;
                }
        );
    }
}
```

### Docker Compose로 Sentinel 구성

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  redis-master:
    image: redis:7-alpine
    container_name: redis-master
    command: redis-server --requirepass redis123
    ports:
      - "6379:6379"
    networks:
      - redis-net

  redis-slave-1:
    image: redis:7-alpine
    container_name: redis-slave-1
    command: >
      redis-server
      --requirepass redis123
      --masterauth redis123
      --slaveof redis-master 6379
    ports:
      - "6380:6379"
    depends_on:
      - redis-master
    networks:
      - redis-net

  redis-slave-2:
    image: redis:7-alpine
    container_name: redis-slave-2
    command: >
      redis-server
      --requirepass redis123
      --masterauth redis123
      --slaveof redis-master 6379
    ports:
      - "6381:6379"
    depends_on:
      - redis-master
    networks:
      - redis-net

  sentinel-1:
    image: redis:7-alpine
    container_name: redis-sentinel-1
    command: >
      redis-sentinel
      /etc/redis/sentinel.conf
      --sentinel
    volumes:
      - ./sentinel1.conf:/etc/redis/sentinel.conf
    ports:
      - "26379:26379"
    depends_on:
      - redis-master
    networks:
      - redis-net

  sentinel-2:
    image: redis:7-alpine
    container_name: redis-sentinel-2
    command: redis-sentinel /etc/redis/sentinel.conf --sentinel
    volumes:
      - ./sentinel2.conf:/etc/redis/sentinel.conf
    ports:
      - "26380:26379"
    depends_on:
      - redis-master
    networks:
      - redis-net

  sentinel-3:
    image: redis:7-alpine
    container_name: redis-sentinel-3
    command: redis-sentinel /etc/redis/sentinel.conf --sentinel
    volumes:
      - ./sentinel3.conf:/etc/redis/sentinel.conf
    ports:
      - "26381:26379"
    depends_on:
      - redis-master
    networks:
      - redis-net

networks:
  redis-net:
    driver: bridge
```

**sentinel1.conf:**
```conf
port 26379
sentinel monitor mymaster redis-master 6379 2
sentinel auth-pass mymaster redis123
sentinel down-after-milliseconds mymaster 5000
sentinel parallel-syncs mymaster 1
sentinel failover-timeout mymaster 10000
```

---

## 3. Redis Cluster (확장성)

### 🔍 Cluster가 필요한 이유

```
┌─────────────────────────────────────────────────────────┐
│              단일 Redis 서버의 한계                     │
│                                                         │
│  데이터가 100GB인데 RAM이 32GB뿐?                       │
│  → 저장 불가 ❌                                         │
│                                                         │
│  요청이 초당 10만 건인데?                               │
│  → 서버 감당 불가 ❌                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                 Redis Cluster로 해결!                  │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐│
│  │  Master 1    │  │  Master 2    │  │  Master 3    ││
│  │  Slot 0-5460 │  │Slot 5461-10922│  │Slot10923-16383││
│  │    32GB      │  │    32GB      │  │    32GB      ││
│  └──────────────┘  └──────────────┘  └──────────────┘│
│         ▲                 ▼                 ▲         │
│         │    복제         │                 │         │
│  ┌─────┴─────┐    ┌──────┴───────┐    ┌───┴─────┐   │
│  │ Replica 1 │    │  Replica 2   │    │Replica 3│   │
│  │   32GB    │    │    32GB      │    │  32GB   │   │
│  └───────────┘    └──────────────┘    └─────────┘   │
│                                                         │
│  ✅ 총 192GB 저장 가능!                                 │
│  ✅ 읽기 성능 2배 향상!                                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Hash Slot 개념

Redis Cluster는 데이터를 **16384개의 Hash Slot**으로 나눕니다.

```
Key: "user:123"
       │
       ▼
CRC16("user:123") % 16384 = 5432
                           │
                           ▼
                    Slot 5432
                           │
                           ▼
              ┌──────────────────────┐
              │   Master 2           │
              │ (Slot 5461-10922)    │
              └──────────────────────┘
```

### Spring Boot Cluster 설정

**application.yml:**
```yaml
spring:
  redis:
    cluster:
      nodes:
        - localhost:7000
        - localhost:7001
        - localhost:7002
        - localhost:7003
        - localhost:7004
        - localhost:7005
      max-redirects: 3
    password: ${REDIS_PASSWORD}
```

**Redisson Cluster 설정:**

```java
@Configuration
public class RedissonClusterConfig {

    @Value("${spring.redis.cluster.nodes}")
    private List<String> clusterNodes;

    @Value("${spring.redis.password:}")
    private String password;

    @Bean
    public RedissonClient redissonClient() {
        Config config = new Config();

        config.useClusterServers()
                .addNodeAddress(clusterNodes.stream()
                        .map(node -> "redis://" + node)
                        .toArray(String[]::new))
                .setPassword(password.isEmpty() ? null : password)

                // 클러스터 연결 설정
                .setScanInterval(5000) // 클러스터 토폴로지 스캔 간격
                .setSlaveConnectionMinimumIdleSize(10)
                .setMasterConnectionMinimumIdleSize(10)
                .setIdleConnectionTimeout(10000)
                .setConnectTimeout(5000)
                .setTimeout(3000)

                // 재시도 설정
                .setRetryAttempts(3)
                .setRetryInterval(1500)

                // 재연결 설정
                .setReconnectionTimeout(10000);

        return Redisson.create(config);
    }
}
```

### Docker Compose로 Cluster 구성

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  redis-cluster-1:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --port 7000
    ports:
      - "7000:7000"
    networks:
      - redis-cluster-net

  redis-cluster-2:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --port 7001
    ports:
      - "7001:7001"
    networks:
      - redis-cluster-net

  redis-cluster-3:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --port 7002
    ports:
      - "7002:7002"
    networks:
      - redis-cluster-net

  redis-cluster-4:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --port 7003
    ports:
      - "7003:7003"
    networks:
      - redis-cluster-net

  redis-cluster-5:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --port 7004
    ports:
      - "7004:7004"
    networks:
      - redis-cluster-net

  redis-cluster-6:
    image: redis:7-alpine
    command: redis-server --cluster-enabled yes --cluster-config-file nodes.conf --port 7005
    ports:
      - "7005:7005"
    networks:
      - redis-cluster-net

  redis-cluster-init:
    image: redis:7-alpine
    command: >
      redis-cli --cluster create
      redis-cluster-1:7000
      redis-cluster-2:7001
      redis-cluster-3:7002
      redis-cluster-4:7003
      redis-cluster-5:7004
      redis-cluster-6:7005
      --cluster-replicas 1
      --cluster-yes
    depends_on:
      - redis-cluster-1
      - redis-cluster-2
      - redis-cluster-3
      - redis-cluster-4
      - redis-cluster-5
      - redis-cluster-6
    networks:
      - redis-cluster-net

networks:
  redis-cluster-net:
    driver: bridge
```

---

## 4. Sentinel vs Cluster 비교

| 특징 | Sentinel | Cluster |
|------|----------|---------|
| **목적** | 고가용성 (HA) | 확장성 (Scaling) |
| **데이터 크기** | 단일 서버 메모리 한계 | 여러 서버에 분산 |
| **복제** | 마스터-슬레이브 | 마스터-레플리카 |
| **장애 복구** | 자동 Failover | 자동 Failover |
| **클라이언트** | Sentinel에 질의 | 어떤 노드에나 접속 |
| **복잡도** | ⭐⭐ 중간 | ⭐⭐⭐ 높음 |
| **운영 난이도** | 비교적 쉬움 | 복잡함 |
| **트래픽 분산** | 읽기만 분산 가능 | 읽기/쓰기 모두 분산 |

### 언제 어떤 것을 사용할까요?

```
┌─────────────────────────────────────────────────────────┐
│                    선택 가이드                          │
│                                                         │
│  데이터가 32GB 이하?                                    │
│      │                                                  │
│      ├─ 네 → Redis Sentinel (충분함)                    │
│      │        • 구현 쉬움                               │
│      │        • 고가용성 보장                           │
│      │                                                  │
│      └─ 아니오 → Redis Cluster (필수)                   │
│                • 데이터 분산 저장                       │
│                • 수평 확장 가능                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 5. 운영 시 주의사항

### ⚠️ 네트워크 파티션

```
정상 상태:
  [Master] ◀───→ [Sentinel] ◀───→ [Slave]

네트워크 분단:
  [Master]  XXXXX  [Sentinel] ◀───→ [Slave]
     │                          │
   고립됨                   새 마스터로 승격!

문제 발생 (Split-brain):
  기존 마스터가 계속 쓰기를 받음
  새 마스터도 쓰기를 받음
  → 데이터 불일치!
```

**해결 방법:**
- `min-replicas-to-write` 설정
- 과반수 Sentinel 합의 필요

### ⚠️ 메모리 관리

```bash
# 최대 메모리 설정
maxmemory 2gb

# 메모리 정책
maxmemory-policy allkeys-lru  # LRU로 Eviction

# 복제 버퍼
client-output-buffer-limit normal 0 0 0
client-output-buffer-limit replica 256mb 64mb 60
```

### ⚠️ 모니터링

```java
@Component
@RequiredArgsConstructor
public class RedisHealthMonitor {

    private final RedissonClient redissonClient;

    @Scheduled(fixedRate = 30000) // 30초마다
    public void checkRedisHealth() {
        try {
            // 클러스터 정보 조회
            if (redissonClient.getClusterNodes() != null) {
                // Cluster 모드
                redissonClient.getClusterNodes().forEach(node -> {
                    try {
                        // PING 테스트
                        node.ping();
                        log.debug("Redis Cluster Node healthy: {}", node);
                    } catch (Exception e) {
                        log.warn("Redis Cluster Node unhealthy: {}", node);
                        // 알림 발송
                        sendAlert("Redis Cluster Node unhealthy: " + node);
                    }
                });
            } else {
                // Sentinel/Single 모드
                redissonClient.getKeys().count();
                log.debug("Redis healthy");
            }

        } catch (Exception e) {
            log.error("Redis health check failed", e);
            sendAlert("Redis health check failed: " + e.getMessage());
        }
    }

    private void sendAlert(String message) {
        // 알림 발송 로직 (Slack, Email 등)
    }
}
```

### ✅ 백업 전략

```bash
# RDB 스냅샷 설정
save 900 1      # 15분 내 1번 변경 시
save 300 10     # 5분 내 10번 변경 시
save 60 10000   # 1분 내 10000번 변경 시

# AOF 설정 (Append Only File)
appendonly yes
appendfsync everysec
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
```

---

## 6. 요약 정리

```
┌─────────────────────────────────────────────────────┐
│           Cluster & Sentinel 요약                    │
├─────────────────────────────────────────────────────┤
│  📌 Sentinel: 고가용성 (HA)                          │
│     • 마스터-슬레이브 모니터링                       │
│     • 자동 장애 복구 (Failover)                      │
│     • 데이터 크기: 단일 서버 한계                    │
│     • 난이도: ⭐⭐                                    │
│                                                     │
│  📌 Cluster: 확장성 (Scaling)                        │
│     • 데이터를 여러 서버에 분산 (Hash Slot)           │
│     • 자동 장애 복구                                 │
│     • 데이터 크기: 무한 확장 가능                    │
│     • 난이도: ⭐⭐⭐                                   │
│                                                     │
│  🎯 선택 기준:                                      │
│     • 32GB 이하 → Sentinel                           │
│     • 32GB 초과 → Cluster                            │
│                                                     │
│  ⚠️ 주의사항:                                      │
│     • 네트워크 파티션 (Split-brain)                 │
│     • 메모리 관리                                   │
│     • 정기 백업                                     │
│     • 모니터링 필수                                 │
│                                                     │
│  💡 예약 시스템 활용:                               │
│     • 소규모: Sentinel (안정적 운영)                │
│     • 대규모: Cluster (수평 확장)                   │
└─────────────────────────────────────────────────────┘
```

---

## 📚 더 알아보기

- [Redis Sentinel 공식 문서](https://redis.io/docs/manual/sentinel/)
- [Redis Cluster 공식 문서](https://redis.io/docs/manual/cluster-tutorial/)
- [Redisson Cluster 설정](https://github.com/redisson/redisson/wiki/Cluster)

---

> 작성일: 2026년 2월 26일
>
> 운영 환경에서는 Sentinel 또는 Cluster가 필수입니다. 데이터 크기와 트래픽에 따라 적절한 선택을 하세요!
