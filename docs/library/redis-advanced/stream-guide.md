# Redis Stream 심화 가이드

> **쉬운 비유:** Stream은 "이벤트 일지"나 "감사 로그"와 같습니다. 일어난 모든 일을 시간 순서대로 기록하고, 필요할 때 다시 읽을 수 있습니다!

---

## 1. Stream이란 무엇인가요?

### 💡 쉬운 비유: "이벤트 일지"

```
┌─────────────────────────────────────────────────────────┐
│                 Redis Stream                            │
│                                                         │
│  📔 Stream: "reservation:events"                       │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ [1] 2024-02-26 10:00:15                        │   │
│  │     userA가 seat:123를 예약함                  │   │
│  │     → ID: 1709289615000-0                      │   │
│  ├─────────────────────────────────────────────────┤   │
│  │ [2] 2024-02-26 10:05:30                        │   │
│  │     userB가 seat:456를 예약함                  │   │
│  │     → ID: 1709289930000-0                      │   │
│  ├─────────────────────────────────────────────────┤   │
│  │ [3] 2024-02-26 10:10:45                        │   │
│  │     userA가 seat:123 예약을 취소함             │   │
│  │     → ID: 1709290245000-0                      │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│   👉 시간 순서대로 기록되는 로그!                       │
│   👉 언제든 다시 읽을 수 있음!                         │
└─────────────────────────────────────────────────────────┘
```

### 🔍 기술적 정의

**Stream = 로그 형태의 데이터 구조**

- **Entry**: 하나의 이벤트/메시지 (Key-Value 쌍들의 집합)
- **ID**: 고유한 식별자 (timestamp-sequence 형태)
- **내부 구조**: Radix Tree (메모리 효율적)
- **특징**: 메시지가 저장되고, 소비자 그룹을 통한 여러 소비자 지원

---

## 2. Stream이 왜 필요한가요?

### 🎯 예약 시스템에서의 활용

| 상황 | Stream 활용 | 설명 |
|------|-------------|------|
| **이벤트 로그** | 모든 예약 이벤트 기록 | 감사, 분석용 |
| **좌석 이력** | 좌석 상태 변경 트래킹 | 변경 내역 조회 |
| **메시지 큐** | 비동기 처리 | 예약 확인 이메일 발송 등 |
| **이벤트 소싱** | 상태를 이벤트로 저장 | 재현, 디버깅용 |

### ⚡ Pub/Sub vs Stream

```
┌─────────────────────────────────────────────────────────┐
│  Pub/Sub (라디오 방송)                                  │
│                                                         │
│  방송: "자리 났어요!"                                   │
│   └─▶ 청취자 A: 받음 ✅                                │
│   └─▶ 청취자 B: 받음 ✅                                │
│   └─▶ 청취자 C: (꺼져 있음) ❌ 못 받음!                │
│                                                         │
│  → 받지 못하면 사라짐!                                  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Stream (녹화된 방송)                                   │
│                                                         │
│  기록: "자리 났어요!"                                   │
│   └─▶ 청취자 A: 나중에 와서 다시 봄 ✅                 │
│   └─▶ 청취자 B: 나중에 와서 다시 봄 ✅                 │
│   └─▶ 청취자 C: 나중에 와서 다시 봄 ✅                 │
│                                                         │
│  → 언제든 다시 읽을 수 있음!                            │
└─────────────────────────────────────────────────────────┘
```

---

## 3. 기본 명령어

### 3.1 이벤트 추가: XADD

```bash
# XADD key ID field value
XADD reservation:events * type RESERVATION seatId 123 userId userA

# 결과
"1709289615000-0"  # 자동 생성된 ID

# ID를 직접 지정
XADD reservation:events 1709289615000-1 type CANCEL seatId 123 userId userA
```

### 3.2 이벤트 읽기: XREAD

```bash
# 맨 처음부터 읽기
XREAD COUNT 2 STREAMS reservation:events 0

# ID 이후부터 읽기 (새 메시지)
XREAD BLOCK 5000 STREAMS reservation:events $

# BLOCK 5000: 5초간 대기하며 새 메시지 기다림
# $: 가장 최신 ID부터 읽기
```

### 3.3 범위 읽기: XRANGE, XREVRANGE

```bash
# ID 범위로 읽기
XRANGE reservation:events 1709289615000-0 1709290245000-0

# 전체 읽기
XRANGE reservation:events - +

# 역순으로 읽기
XREVRANGE reservation:events + - COUNT 10
```

### 3.4 소비자 그룹: XGROUP

```bash
# 소비자 그룹 생성
XGROUP CREATE reservation:events mygroup 0 MKSTREAM

# 그룹에서 읽기
XREADGROUP GROUP mygroup consumer1 COUNT 1 STREAMS reservation:events >

# 메시지 확인 처리
XACK reservation:events mygroup 1709289615000-0

# 대기 중인 메시지 조회
XPENDING reservation:events mygroup
```

### 3.5 길이 조회: XLEN

```bash
XLEN reservation:events
```

### 3.6 삭제: XDEL, XTRIM

```bash
# 특정 ID 삭제
XDEL reservation:events 1709289615000-0

# 오래된 데이터 삭제 (최근 1000개만 유지)
XTRIM reservation:events MAXLEN ~ 1000
```

---

## 4. 예약 시스템 실전 예제

### 🎯 예제 1: 예약 이벤트 로그

**시나리오:** 모든 예약 관련 이벤트를 기록하여 감사 및 분석에 활용합니다.

#### 아키텍처

```
┌─────────────────────────────────────────────────────────┐
│                 예약 이벤트 로그 시스템                 │
│                                                         │
│  [예약 생성]  [예약 수정]  [예약 취소]                 │
│       │           │           │                         │
│       └───────────┴───────────┘                         │
│                   │                                     │
│                   ▼                                     │
│  ┌─────────────────────────────────────────────────┐   │
│  │   Redis Stream: "reservation:events"            │   │
│  │                                                  │   │
│  │   ID           Type        Data                 │   │
│  │   ─────────────────────────────────────────     │   │
│  │   1709-0       CREATED     seat:123, user:A     │   │
│  │   1709-1       UPDATED     seat:123, time:18    │   │
│  │   1709-2       CANCELLED   seat:123, user:A     │   │
│  │   1710-0       CREATED     seat:456, user:B     │   │
│  └─────────────────────────────────────────────────┘   │
│                   │                                     │
│       ┌───────────┼───────────┐                         │
│       ▼           ▼           ▼                         │
│  [감사 로그]  [분석]  [이메일 발송]                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### Spring Boot 구현

**이벤트 DTO:**

```java
package com.kdreservation.redis.stream.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReservationEvent {

    @JsonProperty("type")
    private EventType type;

    @JsonProperty("reservationId")
    private Long reservationId;

    @JsonProperty("seatId")
    private Long seatId;

    @JsonProperty("userId")
    private String userId;

    @JsonProperty("timestamp")
    private Long timestamp;

    @JsonProperty("data")
    private Map<String, Object> additionalData;

    public enum EventType {
        CREATED,        // 예약 생성
        UPDATED,        // 예약 수정
        CANCELLED,      // 예약 취소
        CONFIRMED,      // 예약 확정
        EXPIRED         // 예약 만료
    }
}
```

**Stream Producer (이벤트 기록):**

```java
package com.kdreservation.redis.stream.producer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kdreservation.redis.stream.dto.ReservationEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.stream.MapRecord;
import org.springframework.data.redis.connection.stream.StreamRecords;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReservationEventProducer {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String STREAM_KEY = "stream:reservation:events";

    /**
     * 예약 이벤트를 Stream에 기록
     *
     * @param event 기록할 이벤트
     * @return 생성된 Stream Entry ID
     */
    public String recordEvent(ReservationEvent event) {
        try {
            // 타임스탬프 설정 (없으면 현재 시간)
            if (event.getTimestamp() == null) {
                event.setTimestamp(
                        LocalDateTime.now()
                                .toInstant(ZoneOffset.UTC)
                                .toEpochMilli()
                );
            }

            // 이벤트를 Map으로 변환
            Map<String, String> eventMap = convertEventToMap(event);

            // Stream에 추가
            MapRecord<String, String, String> record =
                    StreamRecords.string(eventMap)
                            .withStreamKey(STREAM_KEY);

            String recordId = redisTemplate.opsForStream()
                    .add(record)
                    .getValue();

            log.info("이벤트 기록 완료: type={}, recordId={}", event.getType(), recordId);

            return recordId;

        } catch (Exception e) {
            log.error("이벤트 기록 실패", e);
            throw new RuntimeException("이벤트 기록 실패", e);
        }
    }

    /**
     * 예약 생성 이벤트 기록
     */
    public String recordReservationCreated(Long reservationId, Long seatId, String userId) {
        ReservationEvent event = ReservationEvent.builder()
                .type(ReservationEvent.EventType.CREATED)
                .reservationId(reservationId)
                .seatId(seatId)
                .userId(userId)
                .build();

        return recordEvent(event);
    }

    /**
     * 예약 취소 이벤트 기록
     */
    public String recordReservationCancelled(Long reservationId, Long seatId, String userId, String reason) {
        Map<String, Object> data = new HashMap<>();
        data.put("reason", reason);

        ReservationEvent event = ReservationEvent.builder()
                .type(ReservationEvent.EventType.CANCELLED)
                .reservationId(reservationId)
                .seatId(seatId)
                .userId(userId)
                .additionalData(data)
                .build();

        return recordEvent(event);
    }

    /**
     * 예약 수정 이벤트 기록
     */
    public String recordReservationUpdated(Long reservationId, Long seatId, String userId,
                                           Map<String, Object> changes) {
        ReservationEvent event = ReservationEvent.builder()
                .type(ReservationEvent.EventType.UPDATED)
                .reservationId(reservationId)
                .seatId(seatId)
                .userId(userId)
                .additionalData(changes)
                .build();

        return recordEvent(event);
    }

    /**
     * 예약 만료 이벤트 기록
     */
    public String recordReservationExpired(Long reservationId, Long seatId, String userId) {
        ReservationEvent event = ReservationEvent.builder()
                .type(ReservationEvent.EventType.EXPIRED)
                .reservationId(reservationId)
                .seatId(seatId)
                .userId(userId)
                .build();

        return recordEvent(event);
    }

    private Map<String, String> convertEventToMap(ReservationEvent event) {
        try {
            Map<String, String> map = new HashMap<>();
            map.put("type", event.getType().name());
            map.put("reservationId", String.valueOf(event.getReservationId()));
            map.put("seatId", String.valueOf(event.getSeatId()));
            map.put("userId", event.getUserId());
            map.put("timestamp", String.valueOf(event.getTimestamp()));

            if (event.getAdditionalData() != null) {
                String jsonData = objectMapper.writeValueAsString(event.getAdditionalData());
                map.put("data", jsonData);
            }

            return map;

        } catch (Exception e) {
            log.error("이벤트 Map 변환 실패", e);
            throw new RuntimeException("이벤트 Map 변환 실패", e);
        }
    }

    /**
     * Stream 길이 조회
     */
    public long getStreamLength() {
        Long length = redisTemplate.opsForStream().size(STREAM_KEY);
        return length != null ? length : 0;
    }

    /**
     * 오래된 데이터 정리 (최근 N개만 유지)
     */
    public long trimStream(long maxLength) {
        return redisTemplate.opsForStream().trim(STREAM_KEY, maxLength);
    }
}
```

**사용 예시 (Service에서):**

```java
@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationEventProducer eventProducer;
    private final ReservationRepository reservationRepository;

    /**
     * 예약 생성
     */
    @Transactional
    public Reservation createReservation(CreateReservationRequest request) {
        // 1. 예약 생성
        Reservation reservation = Reservation.builder()
                .seatId(request.getSeatId())
                .userId(request.getUserId())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .status(Reservation.Status.PENDING)
                .build();

        reservation = reservationRepository.save(reservation);

        // 2. 이벤트 기록
        eventProducer.recordReservationCreated(
                reservation.getId(),
                reservation.getSeatId(),
                reservation.getUserId()
        );

        log.info("예약 생성 및 이벤트 기록 완료: reservationId={}", reservation.getId());

        return reservation;
    }

    /**
     * 예약 취소
     */
    @Transactional
    public void cancelReservation(Long reservationId, String reason) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new NotFoundException("예약을 찾을 수 없습니다"));

        reservation.cancel();
        reservationRepository.save(reservation);

        // 이벤트 기록
        eventProducer.recordReservationCancelled(
                reservation.getId(),
                reservation.getSeatId(),
                reservation.getUserId(),
                reason
        );

        log.info("예약 취소 및 이벤트 기록 완료: reservationId={}", reservationId);
    }
}
```

---

### 🎯 예제 2: Stream Consumer (소비자)

**시나리오:** 기록된 이벤트를 읽어서 추가 작업(이메일 발송, 통계 등)을 수행합니다.

```java
package com.kdreservation.redis.stream.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kdreservation.redis.stream.dto.ReservationEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.stream.*;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReservationEventConsumer {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String STREAM_KEY = "stream:reservation:events";
    private static final String CONSUMER_GROUP = "reservation-group";
    private static final String CONSUMER_NAME = "email-sender";

    /**
     * 초기화: 소비자 그룹 생성
     */
    public void initializeConsumerGroup() {
        try {
            redisTemplate.opsForStream()
                    .createGroup(STREAM_KEY, ReadOffset.from("0"), CONSUMER_GROUP);

            log.info("소비자 그룹 생성 완료: group={}", CONSUMER_GROUP);

        } catch (Exception e) {
            log.info("소비자 그룹 이미 존재함: group={}", CONSUMER_GROUP);
        }
    }

    /**
     * 새 이벤트 처리 (스케줄링)
     */
    @Scheduled(fixedDelay = 1000) // 1초마다 체크
    public void processNewEvents() {
        try {
            // 소비자 그룹에서 새 메시지 읽기
            List<MapRecord<String, String, String>> messages =
                    redisTemplate.opsForStream()
                            .read(Consumer.from(CONSUMER_GROUP, CONSUMER_NAME),
                                    StreamReadOptions.empty().count(10)
                                            .block(Duration.ofSeconds(2)),
                                    StreamOffset.create(STREAM_KEY, ReadOffset.lastConsumed()));

            if (messages != null && !messages.isEmpty()) {
                log.info("새 이벤트 {}개 수신", messages.size());

                for (MapRecord<String, String, String> message : messages) {
                    processMessage(message);
                }
            }

        } catch (Exception e) {
            log.error("이벤트 처리 중 오류 발생", e);
        }
    }

    /**
     * 메시지 처리
     */
    private void processMessage(MapRecord<String, String, String> message) {
        try {
            RecordId recordId = message.getId();
            Map<String, String> values = message.getValue();

            // Map을 이벤트 객체로 변환
            ReservationEvent event = convertMapToEvent(values);

            log.info("이벤트 처리: type={}, recordId={}", event.getType(), recordId);

            // 이벤트 타입에 따른 처리
            switch (event.getType()) {
                case CREATED:
                    handleReservationCreated(event);
                    break;
                case CANCELLED:
                    handleReservationCancelled(event);
                    break;
                case EXPIRED:
                    handleReservationExpired(event);
                    break;
                default:
                    log.debug("처리하지 않는 이벤트 타입: {}", event.getType());
            }

            // 메시지 확인 처리 (ACK)
            redisTemplate.opsForStream()
                    .acknowledge(STREAM_KEY, CONSUMER_GROUP, recordId);

            log.info("이벤트 처리 완료 및 ACK: recordId={}", recordId);

        } catch (Exception e) {
            log.error("메시지 처리 실패: message={}", message, e);
        }
    }

    private void handleReservationCreated(ReservationEvent event) {
        log.info("예약 생성 이벤트 처리: reservationId={}", event.getReservationId());

        // 이메일 발송
        sendConfirmationEmail(event);

        // 통계 업데이트
        updateStatistics(event);
    }

    private void handleReservationCancelled(ReservationEvent event) {
        log.info("예약 취소 이벤트 처리: reservationId={}", event.getReservationId());

        // 취소 알림 이메일
        sendCancellationEmail(event);

        // 대기열 처리
        processNextInQueue(event.getSeatId());
    }

    private void handleReservationExpired(ReservationEvent event) {
        log.info("예약 만료 이벤트 처리: reservationId={}", event.getReservationId());

        // 만료 알림
        sendExpirationEmail(event);

        // 좌석 해제
        releaseSeat(event.getSeatId());
    }

    private ReservationEvent convertMapToEvent(Map<String, String> map) {
        try {
            ReservationEvent event = new ReservationEvent();
            event.setType(ReservationEvent.EventType.valueOf(map.get("type")));
            event.setReservationId(Long.valueOf(map.get("reservationId")));
            event.setSeatId(Long.valueOf(map.get("seatId")));
            event.setUserId(map.get("userId"));
            event.setTimestamp(Long.valueOf(map.get("timestamp")));

            if (map.containsKey("data")) {
                Map<String, Object> data = objectMapper.readValue(
                        map.get("data"),
                        objectMapper.getTypeFactory().constructMapType(HashMap.class, String.class, Object.class)
                );
                event.setAdditionalData(data);
            }

            return event;

        } catch (Exception e) {
            log.error("Map을 이벤트로 변환 실패", e);
            throw new RuntimeException("이벤트 변환 실패", e);
        }
    }

    private void sendConfirmationEmail(ReservationEvent event) {
        // 이메일 발송 로직
        log.info("확인 이메일 발송: userId={}", event.getUserId());
    }

    private void sendCancellationEmail(ReservationEvent event) {
        // 취소 이메일 발송 로직
        log.info("취소 이메일 발송: userId={}", event.getUserId());
    }

    private void sendExpirationEmail(ReservationEvent event) {
        // 만료 이메일 발송 로직
        log.info("만료 이메일 발송: userId={}", event.getUserId());
    }

    private void updateStatistics(ReservationEvent event) {
        // 통계 업데이트 로직
    }

    private void processNextInQueue(Long seatId) {
        // 대기열 처리 로직
    }

    private void releaseSeat(Long seatId) {
        // 좌석 해제 로직
    }

    /**
     * 미확인 메시지 조회 (Pending)
     */
    public void checkPendingMessages() {
        PendingMessages pending = redisTemplate.opsForStream()
                .pending(STREAM_KEY, Consumer.from(CONSUMER_GROUP, CONSUMER_NAME));

        if (pending != null && !pending.isEmpty()) {
            log.warn("미확인 메시지 존재: count={}", pending.size());
        }
    }

    /**
     * 특정 시간 이상 미확인 메시지 재처리
     */
    @Scheduled(cron = "0 */10 * * * *") // 10분마다
    public void retryPendingMessages() {
        // 5분 이상 미확인 메시지 재처리
        // 클레임(claim) 로직 구현
    }
}
```

---

### 🎯 예제 3: 좌석 상태 변경 이력

**시나리오:** 특정 좌석의 모든 상태 변경 이력을 추적합니다.

```java
package com.kdreservation.redis.stream.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.stream.*;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SeatHistoryService {

    private final StringRedisTemplate redisTemplate;

    private static final String SEAT_STREAM_KEY_PREFIX = "stream:seat:";

    /**
     * 좌석 상태 변경 기록
     *
     * @param seatId    좌석 ID
     * @param fromStatus 이전 상태
     * @param toStatus  새로운 상태
     * @param userId    변경한 사용자
     */
    public void recordStatusChange(Long seatId, String fromStatus, String toStatus, String userId) {
        String streamKey = SEAT_STREAM_KEY_PREFIX + seatId;

        Map<String, String> statusChange = new HashMap<>();
        statusChange.put("fromStatus", fromStatus);
        statusChange.put("toStatus", toStatus);
        statusChange.put("userId", userId);
        statusChange.put("timestamp", String.valueOf(System.currentTimeMillis()));

        MapRecord<String, String, String> record =
                StreamRecords.string(statusChange)
                        .withStreamKey(streamKey);

        String recordId = redisTemplate.opsForStream().add(record).getValue();

        log.info("좌석 상태 변경 기록: seatId={}, recordId={}, {} -> {}",
                seatId, recordId, fromStatus, toStatus);
    }

    /**
     * 좌석 전체 이력 조회
     *
     * @param seatId 좌석 ID
     * @return 상태 변경 이력
     */
    public List<Map<String, String>> getSeatHistory(Long seatId) {
        String streamKey = SEAT_STREAM_KEY_PREFIX + seatId;

        List<MapRecord<String, String, String>> records =
                redisTemplate.opsForStream()
                        .range(streamKey, Range.unbounded());

        List<Map<String, String>> history = new ArrayList<>();

        if (records != null) {
            for (MapRecord<String, String, String> record : records) {
                Map<String, String> entry = new HashMap<>();
                entry.put("recordId", record.getId().getValue());
                entry.putAll(record.getValue());
                history.add(entry);
            }
        }

        log.info("좌석 이력 조회: seatId={}, count={}", seatId, history.size());

        return history;
    }

    /**
     * 최근 N개 이력 조회
     */
    public List<Map<String, String>> getRecentHistory(Long seatId, int count) {
        String streamKey = SEAT_STREAM_KEY_PREFIX + seatId;

        List<MapRecord<String, String, String>> records =
                redisTemplate.opsForStream()
                        .reverseRange(streamKey, Range.unbounded(), Limit.limit().count(count));

        List<Map<String, String>> history = new ArrayList<>();

        if (records != null) {
            for (MapRecord<String, String, String> record : records) {
                Map<String, String> entry = new HashMap<>();
                entry.put("recordId", record.getId().getValue());
                entry.putAll(record.getValue());
                history.add(entry);
            }
        }

        return history;
    }

    /**
     * 특정 기간 이력 조회
     */
    public List<Map<String, String>> getHistoryByTimeRange(Long seatId, long fromTimestamp, long toTimestamp) {
        String streamKey = SEAT_STREAM_KEY_PREFIX + seatId;

        // 타임스탬프 기반 ID 생성
        String fromId = fromTimestamp + "-0";
        String toId = toTimestamp + "-0";

        List<MapRecord<String, String, String>> records =
                redisTemplate.opsForStream()
                        .range(streamKey, Range.closed(fromId, toId));

        List<Map<String, String>> history = new ArrayList<>();

        if (records != null) {
            for (MapRecord<String, String, String> record : records) {
                Map<String, String> entry = new HashMap<>();
                entry.put("recordId", record.getId().getValue());
                entry.putAll(record.getValue());
                history.add(entry);
            }
        }

        return history;
    }
}
```

---

## 5. 주의사항 및 모범 사례

### ⚠️ 주의사항

1. **무한 증가 방지**
   ```java
   // 주기적으로 오래된 데이터 삭제
   @Scheduled(cron = "0 0 2 * * *") // 매일 새벽 2시
   public void trimOldEvents() {
       // 최근 10000개만 유지
       streamProducer.trimStream(10000);
   }
   ```

2. **메시지 중복 처리 가능성**
   - Consumer가 메시지를 처리하고 ACK하기 전에 죽으면
   - 다른 Consumer가 같은 메시지를 받을 수 있음
   - 멱등성(idempotent)하게 처리 필요

3. **소비자 그룹 관리**
   ```java
   // 사용하지 않는 소비자 그룹은 삭제
   redisTemplate.opsForStream().delete(streamKey);
   ```

4. **ID 생성 전략**
   ```java
   // 자동 생성 (*)을 권장
   StreamRecords.string(data).withStreamKey(key);

   // 수동 생성은 충돌 가능성 있음
   StreamRecords.string(data).withId(recordId);
   ```

### ✅ 모범 사례

1. **Key 네이밍 규칙**
   ```java
   // 좋은 예
   "stream:reservation:events"    // 예약 이벤트
   "stream:seat:123"              // 좌석별 이력
   "stream:audit:actions"         // 감사 로그
   ```

2. **에러 처리와 재시도**
   ```java
   private void processWithRetry(MapRecord<String, String, String> message) {
       int maxRetries = 3;

       for (int i = 0; i < maxRetries; i++) {
           try {
               processMessage(message);
               return; // 성공하면 종료
           } catch (Exception e) {
               log.warn("처리 실패 (시도 {}/{}): {}", i + 1, maxRetries, e.getMessage());

               if (i == maxRetries - 1) {
                   // 마지막 시도도 실패하면 DLQ로 이동
                   moveToDeadLetterQueue(message);
               }
           }
       }
   }
   ```

3. **메시지 크기 제한**
   ```java
   // 너무 큰 데이터는 ID만 보내고 따로 조회
   public String recordLargeEvent(Long reservationId) {
       Map<String, String> data = new HashMap<>();
       data.put("reservationId", String.valueOf(reservationId));
       // 상세 데이터는 DB에서 조회

       return redisTemplate.opsForStream().add(record);
   }
   ```

---

## 6. 요약 정리

```
┌─────────────────────────────────────────────────────┐
│                 Stream 요약                          │
├─────────────────────────────────────────────────────┤
│  📌 개념: 로그 형태의 데이터 구조 (이벤트 일지)     │
│                                                     │
│  🎯 주요 용도:                                      │
│     • 이벤트 로그 (감사, 분석)                       │
│     • 메시지 큐 (비동기 처리)                        │
│     • 상태 변경 이력                                 │
│     • 이벤트 소싱                                   │
│                                                     │
│  ⚡ 주요 명령어:                                    │
│     • XADD      - 이벤트 추가                       │
│     • XREAD     - 이벤트 읽기                       │
│     • XRANGE    - 범위 조회                         │
│     • XGROUP    - 소비자 그룹                        │
│     • XREADGROUP - 그룹에서 읽기                    │
│     • XACK      - 메시지 확인 처리                  │
│     • XDEL      - 이벤트 삭제                        │
│     • XTRIM     - 오래된 데이터 정리                │
│                                                     │
│  ✅ 장점:                                          │
│     • 메시지 저장됨 (다시 읽기 가능)                 │
│     • 소비자 그룹 지원                              │
│     • 메시지 재처리 가능                            │
│                                                     │
│  ⚠️ 주의사항:                                      │
│     • 무한 증가 방지 (TRIM 필요)                    │
│     • 멱등성 처리 필요                               │
│     • 소비자 그룹 관리 필요                         │
│                                                     │
│  💡 예약 시스템 활용:                               │
│     • 예약 이벤트 로그                              │
│     • 좌석 상태 변경 이력                           │
│     • 감사 로그                                     │
│     • 비동기 이메일 발송                            │
└─────────────────────────────────────────────────────┘
```

---

## 📚 더 알아보기

- [Redis Stream 공식 문서](https://redis.io/docs/data-types/streams/)
- [Spring Data Redis Stream](https://docs.spring.io/spring-data/redis/docs/current/reference/html/#stream)

---

> 작성일: 2026년 2월 26일
>
> Stream은 이벤트를 기록하고 다시 읽어야 할 때 가장 적합합니다. Pub/Sub과 함께 사용하면 강력한 이벤트 기반 시스템을 구축할 수 있습니다!
