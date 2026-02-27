# Spring Boot에서 Redis 사용 가이드

초등학생도 이해할 수 있는 Redis 이야기

---

## 1. Redis란 무엇인가요?

### 💡 쉬운 비유: "초고속 사물함"

여러분이 학교에 다닐 때, 사물함을 사용해보셨나요?

- **일반 데이터베이스(MySQL)** = 깊숙한 창고
  - 물건을 넣고 빼려면 먼 길을 걸어가야 해요
  - 하지만 정리가 잘 되어 있고, 많은 물건을 저장할 수 있죠

- **Redis** = 교실 바로 옆 초고속 사물함
  - 필요한 물건을 **즉시** 꺼낼 수 있어요
  - 자주 사용하는 물건들을 잠깐 넣어두기 딱이죠

### 🔍 기술적 정의

Redis는 **"인메모리 데이터베이스"**입니다.

- 모든 데이터를 **메모리(RAM)**에 저장해요
- 하드디스크보다 메모리가 훨씬 빠르기 때문에 엄청나게 빠릅니다
- 키-값(Key-Value) 형태로 데이터를 저장합니다

```
┌─────────────────────────────────────┐
│         Redis (메모리)               │
│  ┌─────────┐  ┌─────────┐          │
│  │ 사용자:A │  │ 상품:123 │          │
│  │ = 서울  │  │ = 500개  │          │
│  └─────────┘  └─────────┘          │
│     ⚡ 0.001초만에 찾기! ⚡         │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│      MySQL (하드디스크)              │
│  ┌─────────────────────────────┐    │
│  │ SELECT * FROM users...      │    │
│  └─────────────────────────────┘    │
│        ⏱ 0.1~1초 걸려요 ⏱         │
└─────────────────────────────────────┘
```

---

## 2. Redis는 언제 사용하나요?

### 🎯 주요 용도

| 용도 | 쉬운 설명 | 실제 예시 |
|------|----------|----------|
| **캐시(Cache)** | 자주 묻는 질문 답 미리 적어두기 | 인기 게시글, 홈화면 상품 목록 |
| **세션 저장** | 로그인 정보 잠깐 보관하기 | 사용자 로그인 상태 유지 |
| **랭킹** | 점수 순서대로 정렬하기 | 게임 랭킹, 판매량 순위 |
| **카운터** | 방문자 수 세기 | 조회수, 좋아요 수 |
| **분산 락** | 한 번에 한 사람만 쓰게 하기 | 재고 한정 구매, 예약 시스템 |

---

## 3. Redis의 특징

### ✅ 장점

1. **엄청나게 빠름** ⚡
   - 데이터베이스보다 100~1000배 빨라요
   - 메모리에서 바로 읽어오기 때문이죠

2. **다양한 자료구조** 📦
   - 문자열, 리스트, 해시, 셋, 정렬된 셋 등을 지원해요
   - 필요한 형태로 데이터를 저장할 수 있죠

3. **단순한 구조** 🧩
   - Key-Value 형태라 사용하기 쉬워요
   - "사과 = 5개" 이런 식이에요

4. **데이터 만료 설정** ⏰
   - "10분 뒤에 이 데이터 삭제해"라고 할 수 있어요
   - 자동으로 청소해주니 편리하죠

### ⚠️ 단점

1. **메모리가 비쌈** 💰
   - RAM은 하드디스크보다 비싸요
   - 너무 많은 데이터를 저장하면 문제가 될 수 있죠

2. **전체 데이터 저장엔 부적합** 📊
   - 모든 데이터를 Redis에 넣으면 메모리가 터질 수 있어요
   - 자주 쓰는 데이터만 골라서 저장해야 해요

---

## 4. 분산 락 (Distributed Lock) - 중요!

### 🤔 분산 락이 왜 필요할까요?

**문제 상황: 한정된 상품 동시에 주문하기**

```
예시: 인기 치킨 10마리 남았습니다!

시간 │ 사용자 A │ 사용자 B
─────┼──────────┼──────────
T1   │ 재고 확인: 10마리 │ 재고 확인: 10마리
T2   │ "10마리 있네! 1마리 주문!" │
T3   │ │ "10마리 있네! 1마리 주문!"
T4   │ 주문 완료! 재고: 9마리 │ 주문 완료! 재고: 9마리
     │ ⚠️ 문제: 10 - 1 - 1 = 8이어야 하는데! ⚠️
```

### 🔒 분산 락이란?

**"한 번에 한 사람만 방에 들어갈 수 있게 하는 열쇠"**

```
┌──────────────────────────────────────┐
│        재고 감소 작업 (방)            │
│                                      │
│  🔒 잠금 장치 (분산 락)              │
│  ──────────────────────────────      │
│  1. 열쇠 얻기 (Lock 획득)           │
│  2. 재고 확인                        │
│  3. 재고 감소                        │
│  4. 열쇠 반납 (Lock 해제)           │
└──────────────────────────────────────┘
     │           │           │
     ▼           ▼           ▼
사용자 A    사용자 B    사용자 C
🟢 통과!    🔒 대기...  🔒 대기...
```

### 📝 Redis로 분산 락 구현하기

Spring Boot에서는 Redis의 `SETNX` 명령어를 사용해요.

```java
// 1. 락 획득 시도 (열쇠 얻기)
Boolean lockAcquired = redisTemplate.opsForValue()
    .setIfAbsent("lock:product:123", "locked", 10, TimeUnit.SECONDS);

if (Boolean.TRUE.equals(lockAcquired)) {
    try {
        // 2. 안전하게 작업 수행
        int stock = getProductStock(123);
        if (stock > 0) {
            decreaseStock(123);
        }
    } finally {
        // 3. 반드시 락 해제 (열쇠 반납)
        redisTemplate.delete("lock:product:123");
    }
} else {
    // 락을 못 얻으면 다시 시도하거나 메시지 표시
    throw new RuntimeException("다른 사용자가 작업 중입니다. 잠시 후 다시 시도해주세요.");
}
```

### 🧩 분산 락의 핵심 요소

| 요소 | 설명 | 비유 |
|-----|------|------|
| **Key** | 락의 식별자 | "product:123" = 123번 상품 방의 열쇠 |
| **Value** | 락 소유자 정보 | 누가 열쇠를 가졌는지 표시 |
| **만료 시간** | 락 자동 해제 시간 | 10초 안에 안 끝나면 강제로 열쇠 회수 |

### ⚡ Redisson으로 더 쉽게!

Spring Boot에서는 **Redisson** 라이브러리를 사용하면 분산 락이 훨씬 쉬워져요.

```java
// Redisson 설정
@Bean
public RedissonClient redissonClient() {
    Config config = new Config();
    config.useSingleServer()
        .setAddress("redis://localhost:6379");
    return Redisson.create(config);
}

// 분산 락 사용
RLock lock = redissonClient.getLock("product:123");

try {
    // 락 획득 시도 (최대 5초 대기, 10초 동안 유지)
    if (lock.tryLock(5, 10, TimeUnit.SECONDS)) {
        try {
            // 안전하게 작업 수행
            processOrder(123);
        } finally {
            lock.unlock();
        }
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}
```

### 🎯 분산 락 사용 시 주의사항

1. **반드시 만료 시간 설정** ⏰
   - 프로그램이 죽어도 락이 풀리게 해야 해요
   - 안 그러면 영원히 아무도 못 들어가요!

2. **try-finally로 락 해제 보장** 🛡️
   - 에러가 나더라도 락은 풀어야 해요
   - finally 블록에서 unlock() 호출

3. **락 재시도 로직** 🔄
   - 락을 못 얻었으면 바로 실패하지 말고
   - 잠시 후 다시 시도하게 하세요

4. **락 범위 최소화** 🎯
   - 꼭 필요한 부분만 락으로 감싸세요
   - 너무 넓으면 성능이 느려져요

---

## 5. Spring Boot에서 Redis 설정하기

### 📦 의존성 추가 (build.gradle)

```gradle
implementation 'org.springframework.boot:spring-boot-starter-data-redis'
implementation 'org.redisson:redisson-spring-boot-starter:3.25.0'
```

### ⚙️ 설정 (application.yml)

```yaml
spring:
  redis:
    host: localhost
    port: 6379
    password: # 비밀번호가 있다면
```

### 🚀 사용 예시

```java
@Service
@RequiredArgsConstructor
public class CacheService {

    private final RedisTemplate<String, Object> redisTemplate;

    // 데이터 저장 (캐시)
    public void cacheProduct(String productId, Product product) {
        redisTemplate.opsForValue()
            .set("product:" + productId, product, 30, TimeUnit.MINUTES);
    }

    // 데이터 가져오기
    public Product getProduct(String productId) {
        return (Product) redisTemplate.opsForValue()
            .get("product:" + productId);
    }

    // 랭킹 저장
    public void addScore(String rankingKey, String user, int score) {
        redisTemplate.opsForZSet()
            .add(rankingKey, user, score);
    }

    // 상위 N명 가져오기
    public Set<String> getTopRankers(String rankingKey, int count) {
        return redisTemplate.opsForZSet()
            .reverseRange(rankingKey, 0, count - 1);
    }
}
```

---

## 6. 요약 정리

```
┌─────────────────────────────────────────────────────┐
│                    Redis 요약                        │
├─────────────────────────────────────────────────────┤
│  📌 정의: 초고속 인메모리 데이터베이스               │
│                                                     │
│  🎯 주요 용도:                                      │
│     • 캐시 - 자주 쓰는 데이터 빠르게 가져오기       │
│     • 세션 - 로그인 정보 저장                       │
│     • 랭킹 - 점수 정렬                             │
│     • 분산 락 - 동시 요청 충돌 방지                 │
│                                                     │
│  ✅ 장점: 엄청 빠름, 다양한 자료구조                │
│  ⚠️ 단점: 메모리 비쌈, 모든 데이터 저장 불가        │
│                                                     │
│  🔒 분산 락:                                        │
│     "한 번에 한 사람만!"을 보장하는 열쇠 시스템     │
│     Redis SETNX 또는 Redisson으로 구현              │
└─────────────────────────────────────────────────────┘
```

---

## 📚 더 알아보기

- [Redis 공식 문서](https://redis.io/docs/)
- [Spring Data Redis 레퍼런스](https://docs.spring.io/spring-data/redis/docs/current/reference/html/)
- [Redisson GitHub](https://github.com/redisson/redisson)

---

> 작성일: 2026년 2월 25일
>
> 이 문서는 Redis와 분산 락을 처음 접하는 개발자를 위한 친절한 가이드입니다.
