# Redis ZSet (Sorted Set) 심화 가이드

> **쉬운 비유:** ZSet은 "순위표"나 "리더보드"와 같습니다. 점수에 따라 자동으로 정렬되는 명단이라고 생각하면 됩니다!

---

## 1. ZSet이란 무엇인가요?

### 💡 쉬운 비유: "자동 정렬되는 순위표"

일반적인 리스트는 순서가 고정되어 있지만, **ZSet은 점수(Score)에 따라 자동으로 정렬됩니다.**

```
┌─────────────────────────────────────────┐
│         ZSet (Sorted Set)               │
│  ┌──────────────────────────────────┐  │
│  🥇 철수    Score: 95   (1등)       │  │
│  🥈 영희    Score: 88   (2등)       │  │
│  🥉 민수    Score: 82   (3등)       │  │
│  4   수진    Score: 75   (4등)       │  │
│  └──────────────────────────────────┘  │
│         점수 높은 순으로 자동 정렬!    │
└─────────────────────────────────────────┘
```

### 🔍 기술적 정의

**ZSet = Unique Member + Score**

- **Member**: 중복되지 않는 값 (Set과 동일)
- **Score**: 정렬 기준이 되는 숫자 (float)
- **내부 구조**: Skip List + Hash Table 조합
  - 검색: O(log N)
  - 삽입/삭제: O(log N)
  - 순위 조회: O(log N)

---

## 2. ZSet이 왜 필요한가요?

### 🎯 예약 시스템에서의 활용

| 상황 | ZSet 활용 | 설명 |
|------|----------|------|
| **대기열** | 타임스탬프를 Score로 | 먼저 신청한 순서대로 처리 |
| **인기 시간대** | 예약 수를 Score로 | 가장 인기 있는 시간대 표시 |
| **VIP 우선** | 회원 등급을 Score로 | VIP 회원 먼저 처리 |
| **만료 순서** | 만료 시간을 Score로 | 가장 빨리 만료되는 것부터 |

---

## 3. 기본 명령어

### 3.1 요소 추가: ZADD

```bash
# ZADD key score member
ZADD ranking 95 "철수"
ZADD ranking 88 "영희"
ZADD ranking 82 "민수"
```

### 3.2 범위 조회: ZRANGE

```bash
# 0 ~ -1 (전체), 오름차순
ZRANGE ranking 0 -1
# 결과: 1) "민수" 2) "영희" 3) "철수"

# WITHSCORES 옵션 (점수도 함께)
ZRANGE ranking 0 -1 WITHSCORES
# 결과: 1) "민수" 2) "82" 3) "영희" 4) "88" 5) "철수" 6) "95"

# 내림차순 (높은 점수부터)
ZREVRANGE ranking 0 -1 WITHSCORES
# 결과: 1) "철수" 2) "95" 3) "영희" 4) "88" 5) "민수" 6) "82"
```

### 3.3 순위 조회: ZRANK, ZREVRANK

```bash
# 오름차순 순위 (0부터 시작)
ZRANK ranking "철수"
# 결과: 2 (세 번째)

# 내림차순 순위
ZREVRANK ranking "철수"
# 결과: 0 (첫 번째)
```

### 3.4 점수 조회: ZSCORE

```bash
ZSCORE ranking "철수"
# 결과: "95"
```

### 3.5 점수 범위 조회: ZRANGEBYSCORE

```bash
# 점수가 80 이상 90 미만인 멤버
ZRANGEBYSCORE ranking 80 90 WITHSCORES
# 결과: 1) "민수" 2) "82" 3) "영희" 4) "88"
```

---

## 4. 예약 시스템 실전 예제

### 🎯 예제 1: 좌석 대기열 (FIFO)

**시나리오:** 좌석이 만석일 때, 먼저 신청한 사람이 먼저 좌석을 배정받도록 구현합니다.

#### 아키텍처

```
┌─────────────────────────────────────────────────────┐
│                 대기열 시스템                        │
│                                                     │
│  [신청]  [신청]  [신청]  [신청]  [신청]             │
│   ↓       ↓       ↓       ↓       ↓                │
│  ┌───────────────────────────────────────────┐    │
│  │  ZSet: "queue:seat:123"                   │    │
│  │                                          │    │
│  │  Member    Score      의미               │    │
│  │  ──────────────────────────────────      │    │
│  │  user:A    10001    첫 번째             │    │
│  │  user:B    10002    두 번째             │    │
│  │  user:C    10003    세 번째             │    │
│  │  user:D    10004    네 번째             │    │
│  │                                          │    │
│  │  Score = 신청 시간 타임스탬프            │    │
│  └───────────────────────────────────────────┘    │
│           ↓ 좌석 생기면                          │
│      [user:A 배정]  [user:B 배정]  [user:C 배정]  │
└─────────────────────────────────────────────────────┘
```

#### Spring Boot 구현

**의존성 (build.gradle):**
```gradle
implementation 'org.springframework.boot:spring-boot-starter-data-redis'
```

**Service 구현:**

```java
package com.kdreservation.redis.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class SeatQueueService {

    private final RedisTemplate<String, String> redisTemplate;

    private static final String QUEUE_KEY_PREFIX = "queue:seat:";

    /**
     * 대기열에 추가
     *
     * @param seatId    좌석 ID
     * @param userId    사용자 ID
     * @return 대기열 순위 (0부터 시작)
     */
    public long addToQueue(Long seatId, String userId) {
        String key = QUEUE_KEY_PREFIX + seatId;

        // 현재 시간을 밀리초 단위 타임스탬프로 Score로 사용
        long score = LocalDateTime.now()
                .toInstant(ZoneOffset.UTC)
                .toEpochMilli();

        ZSetOperations<String, String> zSetOps = redisTemplate.opsForZSet();

        // 대기열에 추가
        zSetOps.add(key, userId, score);

        // 내 순위 조회
        Long rank = zSetOps.rank(key, userId);

        log.info("사용자 {}가 좌석 {} 대기열에 추가됨. 순위: {}", userId, seatId, rank);

        return rank != null ? rank : -1;
    }

    /**
     * 내 대기열 순위 조회
     *
     * @param seatId    좌석 ID
     * @param userId    사용자 ID
     * @return 대기열 순위 (없으면 -1)
     */
    public long getMyRank(Long seatId, String userId) {
        String key = QUEUE_KEY_PREFIX + seatId;
        Long rank = redisTemplate.opsForZSet().rank(key, userId);
        return rank != null ? rank : -1;
    }

    /**
     * 대기열 인원 수 조회
     *
     * @param seatId    좌석 ID
     * @return 대기열 인원 수
     */
    public long getQueueSize(Long seatId) {
        String key = QUEUE_KEY_PREFIX + seatId;
        Long size = redisTemplate.opsForZSet().size(key);
        return size != null ? size : 0;
    }

    /**
     * 첫 번째 대기자 조회 (좌석 배정용)
     *
     * @param seatId    좌석 ID
     * @return 첫 번째 대기자 ID (없으면 null)
     */
    public String getFirstInQueue(Long seatId) {
        String key = QUEUE_KEY_PREFIX + seatId;

        // 0번째 (첫 번째) 요소 조회
        Set<String> first = redisTemplate.opsForZSet().range(key, 0, 0);

        if (first != null && !first.isEmpty()) {
            String userId = first.iterator().next();
            log.info("좌석 {}의 첫 번째 대기자: {}", seatId, userId);
            return userId;
        }

        return null;
    }

    /**
     * 대기열에서 제거 (좌석 배정 완료 후)
     *
     * @param seatId    좌석 ID
     * @param userId    사용자 ID
     * @return 제거 성공 여부
     */
    public boolean removeFromQueue(Long seatId, String userId) {
        String key = QUEUE_KEY_PREFIX + seatId;
        Long removed = redisTemplate.opsForZSet().remove(key, userId);

        boolean success = removed != null && removed > 0;
        if (success) {
            log.info("사용자 {}를 좌석 {} 대기열에서 제거함", userId, seatId);
        }

        return success;
    }

    /**
     * 대기열 전체 조회 (관리자용)
     *
     * @param seatId    좌석 ID
     * @return 대기열 전체 (순위, 사용자 ID, 점수)
     */
    public Set<String> getFullQueue(Long seatId) {
        String key = QUEUE_KEY_PREFIX + seatId;
        return redisTemplate.opsForZSet().rangeWithScores(key, 0, -1);
    }

    /**
     * 상위 N명 조회 (알림용)
     *
     * @param seatId    좌석 ID
     * @param count     조회할 인원 수
     * @return 상위 N명
     */
    public Set<String> getTopN(Long seatId, long count) {
        String key = QUEUE_KEY_PREFIX + seatId;
        return redisTemplate.opsForZSet().range(key, 0, count - 1);
    }

    /**
     * 대기열 초기화 (테스트용)
     *
     * @param seatId    좌석 ID
     */
    public void clearQueue(Long seatId) {
        String key = QUEUE_KEY_PREFIX + seatId;
        redisTemplate.delete(key);
        log.info("좌석 {} 대기열 초기화됨", seatId);
    }
}
```

**Controller:**

```java
package com.kdreservation.api.controller;

import com.kdreservation.redis.service.SeatQueueService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/queue")
@RequiredArgsConstructor
public class QueueController {

    private final SeatQueueService queueService;

    // 대기열 신청
    @PostMapping("/seat/{seatId}")
    public ResponseEntity<Map<String, Object>> joinQueue(
            @PathVariable Long seatId,
            @RequestParam String userId
    ) {
        long rank = queueService.addToQueue(seatId, userId);
        long size = queueService.getQueueSize(seatId);

        Map<String, Object> response = new HashMap<>();
        response.put("seatId", seatId);
        response.put("userId", userId);
        response.put("rank", rank + 1); // 1-based 순위
        response.put("queueSize", size);
        response.put("message", "대기열에 등록되었습니다.");

        return ResponseEntity.ok(response);
    }

    // 내 순위 조회
    @GetMapping("/seat/{seatId}/rank")
    public ResponseEntity<Map<String, Object>> getMyRank(
            @PathVariable Long seatId,
            @RequestParam String userId
    ) {
        long rank = queueService.getMyRank(seatId, userId);
        long size = queueService.getQueueSize(seatId);

        Map<String, Object> response = new HashMap<>();
        response.put("seatId", seatId);
        response.put("userId", userId);
        response.put("rank", rank >= 0 ? rank + 1 : -1);
        response.put("queueSize", size);

        if (rank >= 0) {
            response.put("message", "현재 " + (rank + 1) + "번째 대기 중입니다.");
        } else {
            response.put("message", "대기열에 등록되지 않았습니다.");
        }

        return ResponseEntity.ok(response);
    }

    // 대기열 현황 (관리자)
    @GetMapping("/seat/{seatId}/all")
    public ResponseEntity<Set<String>> getFullQueue(@PathVariable Long seatId) {
        Set<String> queue = queueService.getFullQueue(seatId);
        return ResponseEntity.ok(queue);
    }
}
```

---

### 🎯 예제 2: 인기 시간대 순위

**시나리오:** 예약이 많은 시간대를 순위로 표시합니다.

```java
@Slf4j
@Service
@RequiredArgsConstructor
public class PopularTimeSlotService {

    private final RedisTemplate<String, String> redisTemplate;

    private static final String POPULAR_KEY = "ranking:timeslot";

    /**
     * 예약 시 카운트 증가
     *
     * @param timeSlot  시간대 (예: "2024-02-26-18", "2024-02-26-19")
     */
    public void incrementReservation(String timeSlot) {
        // ZINCRBY: Score 증가
        redisTemplate.opsForZSet().incrementScore(POPULAR_KEY, timeSlot, 1);

        log.info("시간대 {} 예약 카운트 증가", timeSlot);
    }

    /**
     * 인기 시간대 상위 N개 조회
     *
     * @param count 조회할 개수
     * @return 상위 N개 시간대
     */
    public Set<String> getPopularTimeSlots(int count) {
        // 내림차순으로 상위 N개
        return redisTemplate.opsForZSet().reverseRange(POPULAR_KEY, 0, count - 1);
    }

    /**
     * 특정 시간대의 예약 수 조회
     *
     * @param timeSlot 시간대
     * @return 예약 수
     */
    public long getReservationCount(String timeSlot) {
        Double score = redisTemplate.opsForZSet().score(POPULAR_KEY, timeSlot);
        return score != null ? score.longValue() : 0;
    }

    /**
     * 전체 인기 시간대 조회 (점수 포함)
     */
    public Set<String> getAllTimeSlotsWithScore() {
        return redisTemplate.opsForZSet().reverseRangeWithScores(POPULAR_KEY, 0, -1);
    }

    /**
     * 일일 초기화 (스케줄러에서 호출)
     */
    public void resetDaily() {
        redisTemplate.delete(POPULAR_KEY);
        log.info("일일 인기 시간대 랭킹 초기화됨");
    }
}
```

---

### 🎯 예제 3: VIP 회원 우선순위

**시나리오:** 회원 등급에 따라 다른 가중치를 부여하여 우선순위를 정합니다.

```java
@Slf4j
@Service
@RequiredArgsConstructor
public class VipQueueService {

    private final RedisTemplate<String, String> redisTemplate;

    public enum MemberGrade {
        BRONZE(0),    // 일반 회원
        SILVER(1000), // 실버 회원 (1000점 가중치)
        GOLD(2000),   // 골드 회원 (2000점 가중치)
        PLATINUM(3000); // 플래티넘 회원 (3000점 가중치)

        private final int weight;

        MemberGrade(int weight) {
            this.weight = weight;
        }

        public int getWeight() {
            return weight;
        }
    }

    private static final String VIP_QUEUE_KEY = "queue:vip:seat:";

    /**
     * VIP 대기열에 추가
     *
     * @param seatId    좌석 ID
     * @param userId    사용자 ID
     * @param grade     회원 등급
     * @return 대기열 순위
     */
    public long addToVipQueue(Long seatId, String userId, MemberGrade grade) {
        String key = VIP_QUEUE_KEY + seatId;

        // Score = 회원 등급 가중치 - 타임스탬프
        // 가중치가 높을수록(높은 등급일수록) Score가 커지고,
        // 같은 등급 내에서는 먼저 신청한 사람(타임스탬프가 작은 사람)이 앞섭니다.
        long timestamp = System.currentTimeMillis();
        double score = grade.getWeight() - (timestamp / 1_000_000.0);

        redisTemplate.opsForZSet().add(key, userId, score);

        Long rank = redisTemplate.opsForZSet().reverseRank(key, userId);

        log.info("VIP 회원 {}({}) 등급 대기열 추가. 순위: {}", userId, grade, rank);

        return rank != null ? rank : -1;
    }

    /**
     * 첫 번째 VIP 대기자 조회
     */
    public String getFirstVip(Long seatId) {
        String key = VIP_QUEUE_KEY + seatId;
        Set<String> first = redisTemplate.opsForZSet().reverseRange(key, 0, 0);

        return (first != null && !first.isEmpty()) ? first.iterator().next() : null;
    }
}
```

---

### 🎯 예제 4: 만료 임박 순서

**시나리오:** 가장 먼저 만료되는 예약부터 처리합니다.

```java
@Slf4j
@Service
@RequiredArgsConstructor
public class ExpirationQueueService {

    private final RedisTemplate<String, String> redisTemplate;

    private static final String EXPIRATION_KEY = "queue:expiration";

    /**
     * 예약 만료 시간을 큐에 추가
     *
     * @param reservationId 예약 ID
     * @param expirationEpochMilli 만료 시간 (에포크 밀리초)
     */
    public void addExpiration(String reservationId, long expirationEpochMilli) {
        // 만료 시간이 빠를수록 Score가 작아서 먼저 나옵니다
        redisTemplate.opsForZSet().add(EXPIRATION_KEY, reservationId, expirationEpochMilli);

        log.info("예약 {} 만료 시간 등록: {}", reservationId, expirationEpochMilli);
    }

    /**
     * 만료된 예약 조회
     *
     * @param currentEpochMilli 현재 시간 (에포크 밀리초)
     * @return 만료된 예약 ID 목록
     */
    public Set<String> getExpiredReservations(long currentEpochMilli) {
        // 현재 시간보다 Score가 작은(이른) 것들 조회
        return redisTemplate.opsForZSet().rangeByScore(EXPIRATION_KEY, 0, currentEpochMilli);
    }

    /**
     * 가장 빨리 만료되는 예약 조회
     */
    public String getFirstToExpire() {
        Set<String> first = redisTemplate.opsForZSet().range(EXPIRATION_KEY, 0, 0);
        return (first != null && !first.isEmpty()) ? first.iterator().next() : null;
    }

    /**
     * 처리된 예약 제거
     */
    public void removeProcessed(String reservationId) {
        redisTemplate.opsForZSet().remove(EXPIRATION_KEY, reservationId);
    }
}
```

---

## 5. 주의사항 및 모범 사례

### ⚠️ 주의사항

1. **Score는 float입니다**
   ```java
   // ❌ 문제: 정수 오버플로우 가능
   long score = Integer.MAX_VALUE + 1;

   // ✅ 올바름: double 사용
   double score = (double) timestamp;
   ```

2. **Member는 고유해야 합니다**
   ```java
   // 같은 userId가 추가되면 Score가 업데이트됩니다
   zSetOps.add(key, "user:A", 100);
   zSetOps.add(key, "user:A", 200);  // Score가 200으로 변경됨
   ```

3. **대용량 데이터 주의**
   - ZSet은 메모리를 많이 사용합니다
   - 수백만 개 이상의 데이터는 다른 방법 고려

### ✅ 모범 사례

1. **Key 네이밍 규칙**
   ```java
   // 좋은 예
   "queue:seat:123"       // 좌석 123번 대기열
   "ranking:timeslot"     // 시간대 랭킹
   "score:user:game"      // 사용자 게임 점수

   // 나쁜 예
   "queue"                // 무슨 대기열인지 모름
   "q"                    // 너무 짧음
   ```

2. **만료 시간 설정**
   ```java
   // 대기열은 영구 보관하지 마세요
   redisTemplate.expire(key, Duration.ofHours(24));
   ```

3. **원자적 연산**
   ```java
   // ✅ ZINCRBY는 원자적입니다
   redisTemplate.opsForZSet().incrementScore(key, member, delta);
   ```

---

## 6. 요약 정리

```
┌─────────────────────────────────────────────────────┐
│                 ZSet 요약                            │
├─────────────────────────────────────────────────────┤
│  📌 개념: Score로 자동 정렬되는 Set                 │
│                                                     │
│  🎯 주요 용도:                                      │
│     • 대기열 (FIFO)                                 │
│     • 랭킹/순위                                     │
│     • 우선순위 큐                                   │
│     • 만료 순서                                     │
│                                                     │
│  ⚡ 주요 명령어:                                    │
│     • ZADD     - 요소 추가                          │
│     • ZRANGE   - 범위 조회                          │
│     • ZRANK    - 순위 조회                          │
│     • ZSCORE   - 점수 조회                          │
│     • ZINCRBY  - 점수 증가                          │
│                                                     │
│  💡 예약 시스템 활용:                               │
│     • 좌석 대기열 (타임스탬프 기반)                 │
│     • 인기 시간대 순위                              │
│     • VIP 회원 우선순위                             │
│     • 예약 만료 순서                                │
└─────────────────────────────────────────────────────┘
```

---

## 📚 더 알아보기

- [Redis ZSet 공식 문서](https://redis.io/docs/data-types/sorted-sets/)
- [Spring Data Redis ZSetOperations](https://docs.spring.io/spring-data/redis/docs/current/api/org/springframework/data/redis/core/ZSetOperations.html)

---

> 작성일: 2026년 2월 26일
>
> ZSet은 예약 시스템의 대기열, 랭킹, 우선순위 처리에 가장 많이 사용되는 자료구조입니다!
