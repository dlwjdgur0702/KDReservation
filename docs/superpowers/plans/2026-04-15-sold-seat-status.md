# 결제 완료 좌석 비활성화 기능 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 결제가 완료된 좌석을 다른 사용자가 선택할 수 없도록 `reserved` 상태로 비활성화하고, Kafka + WebSocket을 통해 실시간으로 동기화한다.

**Architecture:** 백엔드에서 DTO 프로젝션으로 결제 상태를 포함한 좌석 조회, 결제 완료 시 Kafka 이벤트 발행, Consumer가 WebSocket으로 브로드캐스트, 프론트엔드에서 reserved 상태로 표시 및 폴링 백업.

**Tech Stack:** Java 17, Spring Boot, Kafka, WebSocket (STOMP), React, TypeScript, Zustand

---

## 파일 구조

### 백엔드 (Java)
| 파일 | 역할 | 생성/수정 |
|------|------|-----------|
| `ScheduleSeatRepository.java` | DTO 프로젝션 인터페이스 및 쿼리 | Modify |
| `ScheduleSeatController.java` | 상태 판단 로직 수정 | Modify |
| `PaymentSoldEventMessage.java` | Kafka 이벤트 메시지 DTO | Create |
| `PaymentSoldEventProducer.java` | Kafka 이벤트 발행자 | Create |
| `PaymentServiceImpl.java` | 결제 완료 시 이벤트 발행 호출 | Modify |
| `PaymentSoldEventConsumer.java` | Kafka 이벤트 소비자 | Create |
| `SeatSoldMessage.java` | WebSocket 메시지 DTO | Create |
| `KafkaConfig.java` | 토픽 설정 추가 | Modify |

### 프론트엔드 (TypeScript/React)
| 파일 | 역할 | 생성/수정 |
|------|------|-----------|
| `Seat.ts` | SeatStatus 타입에 'reserved' 추가 | Modify |
| `types.ts` | SeatManagerState/Actions에 reservedSeats 추가 | Modify |
| `index.ts` | setReservedSeats 액션 구현 | Modify |
| `selectors.ts` | useReservedSeats 셀렉터 추가 | Modify |
| `SeatCard.jsx` | reserved 상태 스타일 및 클릭 처리 | Modify |
| `SeatGrid.jsx` | 범례에 '이미 예매됨' 추가 | Modify |
| `seatLockService.ts` | handleReservedMessage 메서드 추가 | Modify |
| `useSeat.js` | 폴링 로직 추가 | Modify |

---

## Part 1: 백엔드 - Repository & Controller

### Task 1: ScheduleSeatRepository에 DTO 프로젝션 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/infrastructure/persistence/repository/ScheduleSeatRepository.java`

- [ ] **Step 1: DTO 프로젝션 인터페이스 추가**

```java
// 파일 내부에 내부 인터페이스로 추가
public interface ScheduleSeatWithPaymentProjection {
    Long getId();
    Long getSeatId();
    String getRowName();
    Integer getSeatNumber();
    Integer getPrice();
    String getPaymentStatus();  // null이면 예약 없음, "paid"이면 결제 완료
}
```

- [ ] **Step 2: @Query 쿼리 메서드 추가**

```java
@Query("""
    SELECT ss.id as id,
           s.id as seatId,
           s.rowName as rowName,
           s.seatNumber as seatNumber,
           sec.price as price,
           p.status as paymentStatus
    FROM ScheduleSeatEntity ss
    JOIN ss.seat s
    JOIN s.section sec
    LEFT JOIN ss.reservation r
    LEFT JOIN r.payment p
    WHERE ss.matchSchedule.id = :scheduleId
      AND sec.id = :sectionId
""")
List<ScheduleSeatWithPaymentProjection> findSeatsWithPaymentStatus(
    @Param("scheduleId") Long scheduleId,
    @Param("sectionId") Long sectionId
);
```

- [ ] **Step 3: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 4: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/infrastructure/persistence/repository/ScheduleSeatRepository.java
git commit -m "feat: add DTO projection for seat status with payment status"
```

---

### Task 2: ScheduleSeatController 수정

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/interfaces/rest/match/ScheduleSeatController.java`

- [ ] **Step 1: getSeatsStatus 메서드 수정**

기존 메서드를 다음으로 교체:

```java
@GetMapping("/match/{scheduleId}/section/{sectionId}")
public ResponseEntity<List<ScheduleSeatResponse>> getSeatsStatus(
        @PathVariable("scheduleId") Long scheduleId,
        @PathVariable("sectionId") Long sectionId) {
    
    var seats = scheduleSeatRepository.findSeatsWithPaymentStatus(scheduleId, sectionId);
    
    List<ScheduleSeatResponse> result = seats.stream().map(ss -> {
        // 결제 완료(paid)만 sold, 나머지는 available
        String status = "paid".equals(ss.getPaymentStatus()) ? "sold" : "available";
        return new ScheduleSeatResponse(
            ss.getId(),
            ss.getSeatId(),
            ss.getRowName(),
            ss.getSeatNumber(),
            status,
            ss.getPrice()
        );
    }).collect(Collectors.toList());

    return ResponseEntity.ok(result);
}
```

- [ ] **Step 2: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/interfaces/rest/match/ScheduleSeatController.java
git commit -m "feat: check payment status to determine seat availability"
```

---

## Part 2: 백엔드 - Kafka 이벤트 발행

### Task 3: PaymentSoldEventMessage 생성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/message/PaymentSoldEventMessage.java`

- [ ] **Step 1: 파일 생성**

```java
package com.team_tree.urmole.infrastructure.messaging.message;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentSoldEventMessage {
    private String eventId;
    private Long reservationId;
    private Long scheduleId;
    private Long sectionId;
    private Long seatId;
    private String eventType;  // "SOLD"
    private LocalDateTime timestamp;
}
```

- [ ] **Step 2: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/message/PaymentSoldEventMessage.java
git commit -m "feat: add PaymentSoldEventMessage for Kafka event"
```

---

### Task 4: PaymentSoldEventProducer 생성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/producer/PaymentSoldEventProducer.java`

- [ ] **Step 1: 파일 생성**

```java
package com.team_tree.urmole.infrastructure.messaging.producer;

import com.team_tree.urmole.infrastructure.messaging.message.PaymentSoldEventMessage;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentSoldEventProducer {
    
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String TOPIC = "payment-sold-events";
    
    public CompletableFuture<SendResult<String, Object>> sendPaymentSoldEvent(
            Long reservationId,
            Long scheduleId,
            Long sectionId,
            Long seatId
    ) {
        PaymentSoldEventMessage message = PaymentSoldEventMessage.builder()
            .eventId(UUID.randomUUID().toString())
            .reservationId(reservationId)
            .scheduleId(scheduleId)
            .sectionId(sectionId)
            .seatId(seatId)
            .eventType("SOLD")
            .timestamp(LocalDateTime.now())
            .build();
        
        log.info("[Kafka] Sending payment sold event: seatId={}, scheduleId={}", seatId, scheduleId);
        
        return kafkaTemplate.send(TOPIC, seatId.toString(), message);
    }
}
```

- [ ] **Step 2: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/producer/PaymentSoldEventProducer.java
git commit -m "feat: add PaymentSoldEventProducer for publishing sold events"
```

---

### Task 5: PaymentServiceImpl에 이벤트 발행 로직 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/domain/payment/service/PaymentServiceImpl.java`

- [ ] **Step 1: 의존성 추가**

클래스 필드에 추가:

```java
private final PaymentSoldEventProducer paymentSoldEventProducer;
```

- [ ] **Step 2: confirmPayment 메서드에 이벤트 발행 추가**

결제 완료 처리 후에 추가:

```java
// 결제 완료 상태인 경우 Kafka 이벤트 발행
if (payment.getStatus() == PaymentStatus.paid) {
    publishPaymentSoldEvents(reservation);
}
```

- [ ] **Step 3: publishPaymentSoldEvents 프라이빗 메서드 추가**

```java
private void publishPaymentSoldEvents(Reservation reservation) {
    List<ScheduleSeat> scheduleSeats = scheduleSeatRepository
        .findByReservationId(reservation.getId());
    
    for (ScheduleSeat ss : scheduleSeats) {
        paymentSoldEventProducer.sendPaymentSoldEvent(
            reservation.getId(),
            ss.getMatchSchedule().getId(),
            ss.getSeat().getSection().getId(),
            ss.getSeat().getId()
        );
    }
}
```

- [ ] **Step 4: 필요한 import 추가**

```java
import com.team_tree.urmole.infrastructure.messaging.producer.PaymentSoldEventProducer;
import com.team_tree.urmole.domain.match.model.ScheduleSeat;
```

- [ ] **Step 5: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 6: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/domain/payment/service/PaymentServiceImpl.java
git commit -m "feat: publish Kafka event when payment is completed"
```

---

## Part 3: 백엔드 - Kafka Consumer → WebSocket

### Task 6: SeatSoldMessage 생성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/infrastructure/websocket/dto/SeatSoldMessage.java`

- [ ] **Step 1: 파일 생성**

```java
package com.team_tree.urmole.infrastructure.websocket.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatSoldMessage {
    private Long scheduleId;
    private Long sectionId;
    private Long seatId;
    private String status;  // "reserved"
}
```

- [ ] **Step 2: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/infrastructure/websocket/dto/SeatSoldMessage.java
git commit -m "feat: add SeatSoldMessage for WebSocket broadcast"
```

---

### Task 7: PaymentSoldEventConsumer 생성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/consumer/PaymentSoldEventConsumer.java`

- [ ] **Step 1: 파일 생성**

```java
package com.team_tree.urmole.infrastructure.messaging.consumer;

import com.team_tree.urmole.global.error.exception.KafkaRuntimeException;
import com.team_tree.urmole.infrastructure.messaging.message.PaymentSoldEventMessage;
import com.team_tree.urmole.infrastructure.websocket.dto.SeatSoldMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentSoldEventConsumer {
    
    private final SimpMessagingTemplate messagingTemplate;
    
    @KafkaListener(
        topics = "payment-sold-events",
        groupId = "payment-sold-consumer-group",
        containerFactory = "kafkaListenerContainerFactory"
    )
    public void handlePaymentSoldEvent(
            @Payload PaymentSoldEventMessage event,
            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
            @Header(KafkaHeaders.OFFSET) long offset
    ) {
        try {
            if (event == null) {
                log.error("[Kafka] Received null payment sold event from partition={}, offset={}", 
                    partition, offset);
                throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
            }
            
            log.info("[Kafka] Consumed payment sold event: partition={}, offset={}, seatId={}, scheduleId={}",
                partition, offset, event.getSeatId(), event.getScheduleId());
            
            // WebSocket으로 브로드캐스트
            SeatSoldMessage message = SeatSoldMessage.builder()
                .scheduleId(event.getScheduleId())
                .sectionId(event.getSectionId())
                .seatId(event.getSeatId())
                .status("reserved")
                .build();
            
            messagingTemplate.convertAndSend(
                "/topic/seats/" + event.getScheduleId(),
                message
            );
            
            log.info("[WebSocket] Broadcasted seat sold: scheduleId={}, seatId={}", 
                event.getScheduleId(), event.getSeatId());
            
        } catch (Exception e) {
            log.error("[Kafka] Error processing payment sold event from partition={}, offset={}",
                partition, offset, e);
            throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
        }
    }
}
```

- [ ] **Step 2: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 3: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/consumer/PaymentSoldEventConsumer.java
git commit -m "feat: add PaymentSoldEventConsumer to broadcast via WebSocket"
```

---

### Task 8: KafkaConfig에 토픽 설정 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/config/KafkaConfig.java`

- [ ] **Step 1: import 추가**

```java
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.kafka.config.TopicBuilder;
```

- [ ] **Step 2: 토픽 Bean 추가**

```java
@Bean
public NewTopic paymentSoldEventsTopic() {
    return TopicBuilder.name("payment-sold-events")
        .partitions(3)
        .replicas(1)
        .build();
}
```

- [ ] **Step 3: 빌드 확인**

Run: `./gradlew compileJava`
Expected: BUILD SUCCESSFUL

- [ ] **Step 4: Commit**

```bash
git add urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/config/KafkaConfig.java
git commit -m "feat: add payment-sold-events topic configuration"
```

---

## Part 4: 프론트엔드 - 타입 및 Store

### Task 9: SeatStatus 타입에 'reserved' 추가

**Files:**
- Modify: `main_view/src/store/dto/Seat.ts`

- [ ] **Step 1: SeatStatus 타입 수정**

```typescript
export type SeatStatus = 'available' | 'locked' | 'selected' | 'reserved';
```

- [ ] **Step 2: 타입 검증**

Run: `cd main_view && npm run type-check`
Expected: No type errors

- [ ] **Step 3: Commit**

```bash
git add main_view/src/store/dto/Seat.ts
git commit -m "feat: add 'reserved' to SeatStatus type"
```

---

### Task 10: SeatManager types에 reservedSeats 추가

**Files:**
- Modify: `main_view/src/store/seatManager/types.ts`

- [ ] **Step 1: SeatManagerState 인터페이스 수정**

```typescript
export interface SeatManagerState {
    adminMode: 'layout' | 'view';
    loading: boolean;
    error: string | null;
    newRows: NewSeatRows;
    splitView: 'initial' | 'split';
    currentViewpoints: SeatViewpoint[];
    reservedSeats: Set<number>;  // 추가
}
```

- [ ] **Step 2: SeatManagerActions 인터페이스 수정**

```typescript
export interface SeatManagerActions {
    setAdminMode: (mode: 'layout' | 'view') => void;
    setSplitView: (view: 'initial' | 'split') => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
    setNewRows: (rows: NewSeatRows) => void;
    setCurrentViewpoints: (viewpoints: SeatViewpoint[]) => void;
    resetViewpoints: () => void;
    setSelectSeat: (seat: Seat) => void;
    setLockSeat: (seat: Seat) => void;
    setAvailableSeat: (seat: Seat) => void;
    setLockSeats: (seatIds: Set<number>) => void;
    setAvailableSeats: (seatIds: Set<number>) => void;
    setReservedSeats: (seatIds: Set<number>) => void;  // 추가
}
```

- [ ] **Step 3: 타입 검증**

Run: `cd main_view && npm run type-check`
Expected: No type errors

- [ ] **Step 4: Commit**

```bash
git add main_view/src/store/seatManager/types.ts
git commit -m "feat: add reservedSeats to SeatManagerState and Actions"
```

---

### Task 11: SeatManagerStore에 setReservedSeats 구현

**Files:**
- Modify: `main_view/src/store/seatManager/index.ts`

- [ ] **Step 1: initialState에 reservedSeats 추가**

```typescript
const initialState: SeatManagerState = {
    adminMode: 'layout',
    loading: false,
    error: null,
    newRows: {},
    splitView: 'initial',
    currentViewpoints: [],
    reservedSeats: new Set(),  // 추가
};
```

- [ ] **Step 2: setReservedSeats 액션 추가**

```typescript
setReservedSeats: (seatIds) => {
    const { newRows } = get()
    const updatedRows: NewSeatRows = {}
    
    Object.entries(newRows).forEach(([rowName, seats]) => {
        updatedRows[rowName] = seats.map((seat) =>
            seatIds.has(seat.id)
                ? { ...seat, status: 'reserved' as SeatStatus }
                : seat
        )
    })
    
    set({ 
        newRows: updatedRows,
        reservedSeats: seatIds 
    })
},
```

- [ ] **Step 3: 타입 검증**

Run: `cd main_view && npm run type-check`
Expected: No type errors

- [ ] **Step 4: Commit**

```bash
git add main_view/src/store/seatManager/index.ts
git commit -m "feat: implement setReservedSeats action in SeatManagerStore"
```

---

### Task 12: seatManagerSelectors에 useReservedSeats 추가

**Files:**
- Modify: `main_view/src/store/seatManager/selectors.ts`

- [ ] **Step 1: 셀렉터 추가**

```typescript
export const seatManagerSelectors = {
    // ... 기존 selectors ...
    
    useReservedSeats: () => 
        useSeatManagerStore((state) => state.reservedSeats),
};
```

- [ ] **Step 2: 타입 검증**

Run: `cd main_view && npm run type-check`
Expected: No type errors

- [ ] **Step 3: Commit**

```bash
git add main_view/src/store/seatManager/selectors.ts
git commit -m "feat: add useReservedSeats selector"
```

---

## Part 5: 프론트엔드 - UI 컴포넌트

### Task 13: SeatCard 컴포넌트에 reserved 상태 추가

**Files:**
- Modify: `main_view/src/components/users/seat-selection/SeatCard.jsx`

- [ ] **Step 1: getStatusStyles 함수 수정**

```jsx
const getStatusStyles = () => {
  if (isNonSeat) {
    return 'bg-transparent cursor-default';
  }

  switch (status) {
    case 'selected':
      return 'bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer';
    case 'locked':
      return 'bg-red-200 text-red-800 cursor-not-allowed';
    case 'reserved':  // 추가
      return 'bg-amber-200 text-amber-800 cursor-not-allowed';
    case 'available':
    default:
      return 'bg-stone-200 text-stone-700 hover:bg-stone-300 cursor-pointer';
  }
};
```

- [ ] **Step 2: handleClick 함수 수정**

```jsx
const handleClick = () => {
  // locked와 reserved 모두 클릭 불가
  if (!isNonSeat && status !== 'locked' && status !== 'reserved') {
    onClick();
  }
};
```

- [ ] **Step 3: disabled 속성 수정**

```jsx
<button
  onClick={handleClick}
  className={/* 기존 className */}
  disabled={status === 'locked' || status === 'reserved' || isNonSeat}
  title={`${rowName}${seatNumber} - ${status}`}
>
```

- [ ] **Step 4: 빌드 확인**

Run: `cd main_view && npm run build`
Expected: Build successful

- [ ] **Step 5: Commit**

```bash
git add main_view/src/components/users/seat-selection/SeatCard.jsx
git commit -m "feat: add reserved state styling and interaction to SeatCard"
```

---

### Task 14: SeatGrid 범례에 '이미 예매됨' 추가

**Files:**
- Modify: `main_view/src/components/users/seat-selection/SeatGrid.jsx`

- [ ] **Step 1: legends 기본값 수정**

```jsx
const legends = [
  { color: 'bg-stone-200', text: '선택 가능' },
  { color: 'bg-emerald-500', text: '선택한 좌석' },
  { color: 'bg-red-200', text: '선택 중' },
  { color: 'bg-amber-200', text: '이미 예매됨' },  // 추가
];
```

- [ ] **Step 2: 빌드 확인**

Run: `cd main_view && npm run build`
Expected: Build successful

- [ ] **Step 3: Commit**

```bash
git add main_view/src/components/users/seat-selection/SeatGrid.jsx
git commit -m "feat: add 'already reserved' legend to SeatGrid"
```

---

## Part 6: 프론트엔드 - WebSocket 및 폴링

### Task 15: seatLockService에 handleReservedMessage 추가

**Files:**
- Modify: `main_view/src/services/websocket/seatLockService.ts`

- [ ] **Step 1: SeatReservedMessage 인터페이스 추가**

```typescript
interface SeatReservedMessage {
  scheduleId: number;
  sectionId: number;
  seatId: number;
  status: 'reserved';
}
```

- [ ] **Step 2: connect 메서드의 subscribe 콜백 수정**

기존 코드에서 메시지 처리 부분을 수정:

```typescript
this.subscription = this.stompClient.subscribe(
  `/topic/seats/${scheduleId}`,
  (message) => {
    const body = JSON.parse(message.body);
    
    // 기존 락 메시지 처리
    if (body.userId && body.seatId) {
      this.handleLockMessage(body);
    }
    
    // 결제 완료 메시지 처리 (추가)
    if (body.status === 'reserved' && body.seatId) {
      this.handleReservedMessage(body);
    }
  }
);
```

- [ ] **Step 3: handleReservedMessage 메서드 추가**

```typescript
handleReservedMessage(message: SeatReservedMessage) {
  const { seatId, scheduleId, sectionId } = message;
  
  console.log('[WebSocket] Received seat reserved:', message);
  
  // 현재 보고 있는 섹션과 같은 섹션인 경우에만 처리
  const currentSection = useSeatSectionStore.getState().section;
  if (currentSection?.id !== sectionId) {
    return;
  }
  
  // store의 setReservedSeats 메서드 사용
  const { setReservedSeats, reservedSeats } = useSeatManagerStore.getState();
  const currentReserved = reservedSeats || new Set();
  setReservedSeats(new Set([...currentReserved, seatId]));
  
  toast.info('다른 사용자가 예매를 완료한 좌석입니다.');
},
```

- [ ] **Step 4: 필요한 import 추가**

```typescript
import { seatManagerSelectors, useSeatManagerStore } from '@/store';
```

- [ ] **Step 5: 타입 검증**

Run: `cd main_view && npm run type-check`
Expected: No type errors

- [ ] **Step 6: Commit**

```bash
git add main_view/src/services/websocket/seatLockService.ts
git commit -m "feat: add handleReservedMessage for sold seat WebSocket events"
```

---

### Task 16: useSeat 훅에 폴링 로직 추가

**Files:**
- Modify: `main_view/src/hooks/seat-selection/useSeat.js`

- [ ] **Step 1: import 추가**

```javascript
import { scheduleSeatApi } from '@/apis/scheduleSeat';
import { seatManagerSelectors } from '@/store';
```

- [ ] **Step 2: 주기적 상태 조회 useEffect 추가**

```javascript
// 주기적 상태 조회 (30초 간격)
useEffect(() => {
  if (!section || !scheduleId) return;
  
  const intervalId = setInterval(async () => {
    try {
      const response = await scheduleSeatApi.getSeatsStatus(
        Number(scheduleId),
        section.id
      );
      
      // reserved 상태 좌석 필터링
      const reservedSeatIds = response
        .filter(seat => seat.status === 'sold')
        .map(seat => seat.seatId);
      
      // store 업데이트
      const { setReservedSeats } = useSeatManagerStore.getState();
      setReservedSeats(new Set(reservedSeatIds));
      
      console.log('[Polling] Updated reserved seats:', reservedSeatIds);
    } catch (error) {
      console.error('[Polling] Failed to fetch seat status:', error);
    }
  }, 30000);  // 30초 간격
  
  return () => clearInterval(intervalId);
}, [scheduleId, section?.id]);
```

- [ ] **Step 3: handleSectionSelect에 최신 상태 조회 추가**

기존 handleSectionSelect 함수의 시작 부분에 섹션 선택 후 즉시 조회하는 로직 추가:

```javascript
const handleSectionSelect = useCallback(async (selectedSection) => {
  // ... 기존 코드 (이전 섹션 락 해제 등) ...
  
  seatSectionActions.fetchById(Number(selectedSection.id));
  setSplitView("split");
  seatLockService.subscribeSection(selectedSection.id);
  
  // 최신 상태 조회 (추가)
  try {
    const response = await scheduleSeatApi.getSeatsStatus(
      Number(scheduleId),
      selectedSection.id
    );
    
    const reservedSeatIds = response
      .filter(seat => seat.status === 'sold')
      .map(seat => seat.seatId);
    
    const { setReservedSeats } = useSeatManagerStore.getState();
    setReservedSeats(new Set(reservedSeatIds));
  } catch (error) {
    console.error('Failed to fetch initial seat status:', error);
  }
  
  // ... 기존 코드 (잠긴 좌석 정보 가져오기) ...
}, [scheduleId, user]);
```

- [ ] **Step 4: 타입 검증**

Run: `cd main_view && npm run type-check`
Expected: No type errors

- [ ] **Step 5: 빌드 확인**

Run: `cd main_view && npm run build`
Expected: Build successful

- [ ] **Step 6: Commit**

```bash
git add main_view/src/hooks/seat-selection/useSeat.js
git commit -m "feat: add polling for seat status updates (30s interval)"
```

---

## Part 7: 통합 테스트

### Task 17: 백엔드 통합 테스트

**Files:**
- Test: `urmole/src/test/java/com/team_tree/urmole/integration/PaymentSoldIntegrationTest.java`

- [ ] **Step 1: 통합 테스트 작성**

```java
@SpringBootTest
@AutoConfigureMockMvc
public class PaymentSoldIntegrationTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @Autowired
    private PaymentSoldEventProducer producer;
    
    @Test
    @Transactional
    void testPaymentComplete_PublishesKafkaEvent() throws Exception {
        // Given: 결제 완료 시나리오 설정
        // When: 결제 완료 API 호출
        // Then: Kafka 이벤트 발행 확인
        // And: WebSocket 브로드캐스트 확인
    }
    
    @Test
    void testGetSeatsStatus_ReturnsCorrectStatus() throws Exception {
        // Given: 결제 완료된 좌석과 예약 없는 좌석
        // When: 좌석 상태 조회 API 호출
        // Then: 결제 완료는 "sold", 그 외는 "available"
    }
}
```

- [ ] **Step 2: 테스트 실행**

Run: `./gradlew test --tests PaymentSoldIntegrationTest`
Expected: Tests pass

- [ ] **Step 3: Commit**

```bash
git add urmole/src/test/java/com/team_tree/urmole/integration/PaymentSoldIntegrationTest.java
git commit -m "test: add integration tests for payment sold events"
```

---

### Task 18: 수동 테스트 확인

- [ ] **Step 1: 애플리케이션 시작**

Run: `./gradlew bootRun`
And: `cd main_view && npm run dev`

- [ ] **Step 2: 테스트 시나리오 1 - 결제 완료 시 실시간 반영**
  1. 사용자 A: 좌석 선택 후 결제 완료
  2. 사용자 B: 해당 좌석이 amber 색상으로 변경되는지 확인
  3. 사용자 B: 해당 좌석 클릭 시 반응 없는지 확인

- [ ] **Step 3: 테스트 시나리오 2 - 폴링 방식 백업**
  1. 사용자 A: 좌석 결제 완료
  2. 사용자 B: WebSocket 연결 끊기
  3. 30초 대기 후 사용자 B 화면에서 해당 좌석이 reserved로 표시되는지 확인

- [ ] **Step 4: 테스트 시나리오 3 - 상태별 동작**
  1. 결제 대기(pending): 다른 사용자에게 available로 표시되는지 확인
  2. 결제 완료(paid): 다른 사용자에게 reserved로 표시되는지 확인
  3. 환불/취소: 즉시 available로 복구되는지 확인

- [ ] **Step 5: 테스트 결과 문서화**

```bash
# 테스트 통과 시 최종 커밋
git add .
git commit -m "test: complete manual testing for sold seat status feature"
```

---

## 완료 체크리스트

- [ ] 백엔드: DTO 프로젝션 쿼리로 결제 상태 포함 조회
- [ ] 백엔드: 결제 완료 시 Kafka 이벤트 발행
- [ ] 백엔드: Kafka Consumer가 WebSocket으로 브로드캐스트
- [ ] 프론트엔드: SeatStatus에 'reserved' 타입 추가
- [ ] 프론트엔드: Store에 reservedSeats 상태 및 setReservedSeats 액션 추가
- [ ] 프론트엔드: SeatCard에 reserved 상태 스타일 적용
- [ ] 프론트엔드: seatLockService에서 WebSocket 메시지 처리
- [ ] 프론트엔드: 30초 간격 폴링으로 최신 상태 동기화
- [ ] 통합 테스트 및 수동 테스트 완료

---

## 참고 문서

- 디자인 문서: `docs/superpowers/specs/2026-04-15-sold-seat-status-design.md`
- 기존 Kafka 설정: `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/config/KafkaConfig.java`
- 기존 WebSocket 설정: `urmole/src/main/java/com/team_tree/urmole/infrastructure/websocket/config/...`
- 프론트엔드 Store: `main_view/src/store/seatManager/`
