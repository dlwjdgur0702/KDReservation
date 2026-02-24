# Kafka로 대용량 트래픽 처리하기

## Kafka가 뭐야?

**카페카(Kafka)**는 메시지를 전달하는 우편 배달부 같은 거예요!

```
🏪 상점(프로듀서) → 📮 우편함(Kafka) → 🏠 집(컨슈머)
```

- **프로듀서**: 메시지를 보내는 사람 (예: 예약 요청)
- **카프카**: 메시지를 잠깐 저장하는 우편함
- **컨슈머**: 메시지를 받아서 처리하는 사람 (예: 예약 확정)

---

## 왜 Kafka를 쓸까?

### 비교해 볼까요?

**전화기 (동기 방식)** 📞
```
손님: "예약할게요!" → 직원: "잠시만요..." (기다림) → "완료!"
```
→ 모든 손님이 줄 서서 기다려야 해요 😫

**우편함 (Kafka, 비동기 방식)** 📮
```
손님: "예약할게요!" → 우편함에 넣고 바로 감! → 나중에 직원이 처리
```
→ 기다리지 않고 쭉쭉 진행할 수 있어요 😊

---

## 스프링부트에서 Kafka 사용하기

### 1단계: 설정 (application.yml)

```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092  # 카프카 서버 주소
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.apache.kafka.common.serialization.StringSerializer
    consumer:
      group-id: reservation-group  # 소비자 그룹 이름
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.apache.kafka.common.serialization.StringDeserializer
```

### 2단계: 메시지 보내기 (프로듀서)

```java
@Service
public class ReservationService {

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    // 예약 요청을 카프카에 보내기
    public void sendReservation(String reservationInfo) {
        // "reservation"이라는 우편함에 메시지 넣기
        kafkaTemplate.send("reservation", reservationInfo);
        System.out.println("메시지 보냈어요!");
    }
}
```

### 3단계: 메시지 받기 (컨슈머)

```java
@Service
public class ReservationProcessor {

    // 카프카에서 메시지가 오면 자동으로 실행돼요!
    @KafkaListener(topics = "reservation", groupId = "reservation-group")
    public void processReservation(String message) {
        System.out.println("메시지 받았어요: " + message);

        // 여기서 실제 예약 처리를 해요
        // 1. 좌석 확인
        // 2. 결제 처리
        // 3. 티켓 발급
    }
}
```

---

## 대용량 트래픽 처리 비법 3가지 🚀

### 비법 1: 파티션 (나눠서 처리)

```
📮 우편함 하나보다 📮📮📮 우편함 세 개가 빨라요!
```

```java
// 여러 사람이 동시에 처리할 수 있어요
@KafkaListener(
    topics = "reservation",
    groupId = "reservation-group",
    concurrency = "5"  // 5명이 동시에 처리!
)
public void processReservation(String message) {
    // 처리 코드
}
```

### 비법 2: 배치 (한 번에 처리)

```
편지 하나씩 보내기 ❌
편지 100개 묶음으로 보내기 ✅
```

```java
@KafkaListener(
    topics = "reservation",
    groupId = "reservation-group",
    batch = "true"  // 배치 모드 켜기
)
public void processBatch(List<String> messages) {
    // 메시지를 한 번에 여러 개 처리!
    for (String message : messages) {
        // 처리
    }
}
```

### 비법 3: 재시도 (실패해도 다시 시도)

```java
@RetryableTopic(attempts = "3")  // 3번 다시 시도하기
@KafkaListener(topics = "reservation")
public void processReservation(String message) {
    // 실패해도 자동으로 다시 시도해요!
}
```

---

## 전체 코드 예시 📝

```java
// 1. 설정 파일 (application.yml)
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      acks: all  # 메시지 확실하게 저장!
      retries: 3  // 실패하면 3번 재시도
    consumer:
      max-poll-records: 500  // 한 번에 500개씩 가져오기
      enable-auto-commit: false  // 수동 커밋 (안전하게!)

// 2. 프로듀서 (메시지 보내기)
@Component
public class FastProducer {

    private final KafkaTemplate<String, String> template;

    // 비동기로 빠르게 보내기
    public CompletableFuture<SendResult<String, String>> send(String topic, String message) {
        return template.send(topic, message);
    }
}

// 3. 컨슈머 (메시지 받아서 처리)
@Component
public class FastConsumer {

    // 5개 스레드가 동시에 처리!
    @KafkaListener(
        topics = "reservation",
        groupId = "fast-group",
        concurrency = "5"
    )
    public void handle(String message) {
        // 빠르게 처리!
        processReservation(message);
    }
}
```

---

## 요약 정리 📚

| 개념 | 쉬운 설명 |
|------|----------|
| **Kafka** | 메시지를 저장하는 우편함 |
| **Producer** | 편지 쓰는 사람 |
| **Consumer** | 편지 읽는 사람 |
| **Topic** | 우편함 이름 |
| **Partition** | 우편함 칸막이 (여러 사람이 동시에 처리) |
| **Batch** | 편지 묶음으로 처리 |
| **Ack** | "잘 받았어요" 확인 |

대용량 트래픽 처리의 핵심은:
1. **비동기** - 기다리지 않고 계속 진행
2. **병렬** - 여러 명이 나눠서 처리
3. **배치** - 한 번에 여러 개 처리

이렇게 하면 1만 명이 동시에 예약해도 문제없어요! 🎉
