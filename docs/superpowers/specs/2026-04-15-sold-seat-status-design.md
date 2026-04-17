# 결제 완료 좌석 비활성화 기능 디자인 문서

**작성일:** 2026-04-15
**작성자:** Claude
**상태:** 승인 완료

---

## 1. 개요

### 1.1 목적

결제가 완료된 좌석을 다른 사용자가 선택할 수 없도록 비활성화하고, 실시간으로 이 상태를 동기화하는 기능을 구현한다.

### 1.2 현재 문제점

- `ScheduleSeatController`에서 예약 유무만 확인하여 `available`/`sold` 판단
- 결제 대기(`pending`) 상태인 예약도 `sold`로 표시되어 다른 사용자가 선택 불가
- 결제 완료(`paid`) 상태만 좌석을 비활성화해야 함

### 1.3 해결 방안

1. 백엔드: DTO 프로젝션으로 결제 상태 포함하여 좌석 조회
2. Kafka: 결제 완료 이벤트 발행
3. WebSocket: 다른 사용자에게 실시간 상태 브로드캐스트
4. 프론트엔드: `reserved` 상태 추가 및 실시간 동기화

---

## 2. 백엔드 아키텍처

### 2.1 Repository 수정

**파일:** `urmole/src/main/java/com/team_tree/urmole/infrastructure/persistence/repository/ScheduleSeatRepository.java`

```java
// 인터페이스 기반 프로젝션
public interface ScheduleSeatWithPaymentProjection {
    Long getId();
    Long getSeatId();
    String getRowName();
    Integer getSeatNumber();
    Integer getPrice();
    String getPaymentStatus();  // 결제 상태 (null이면 예약 없음)
}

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

### 2.2 Controller 수정

**파일:** `urmole/src/main/java/com/team_tree/urmole/interfaces/rest/match/ScheduleSeatController.java`

```java
@GetMapping("/match/{scheduleId}/section/{sectionId}")
public ResponseEntity<List<ScheduleSeatResponse>> getSeatsStatus(
        @PathVariable("scheduleId") Long scheduleId,
        @PathVariable("sectionId") Long sectionId) {
    
    var seats = scheduleSeatRepository.findSeatsWithPaymentStatus(scheduleId, sectionId);
    
    List<ScheduleSeatResponse> result = seats.stream()
        .map(ss -> new ScheduleSeatResponse(
            ss.getId(),
            ss.getSeatId(),
            ss.getRowName(),
            ss.getSeatNumber(),
            "paid".equals(ss.getPaymentStatus()) ? "sold" : "available",
            ss.getPrice()
        ))
        .collect(Collectors.toList());
    
    return ResponseEntity.ok(result);
}
```

**상태 로직:**
- `paymentStatus == "paid"` → `"sold"`
- 그 외 (`null`, `"ready"`, `"pending"` 등) → `"available"`

---

## 3. Kafka 이벤트 발행

### 3.1 이벤트 메시지

**파일:** `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/message/PaymentSoldEventMessage.java`

```java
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

### 3.2 이벤트 프로듀서

**파일:** `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/producer/PaymentSoldEventProducer.java`

```java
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
        
        return kafkaTemplate.send(TOPIC, seatId.toString(), message);
    }
}
```

### 3.3 PaymentService 수정

**파일:** `urmole/src/main/java/com/team_tree/urmole/domain/payment/service/PaymentServiceImpl.java`

```java
@Override
@Transactional
public Payment confirmPayment(PaymentConfirmRequestDTO request) {
    // ... 기존 결제 로직 ...
    
    Payment payment = paymentRepository.save(newPayment);
    reservation.updateStatus(ReservationStatus.paid);
    
    // 결제 완료 시 Kafka 이벤트 발행
    if (payment.getStatus() == PaymentStatus.paid) {
        publishPaymentSoldEvents(reservation);
    }
    
    return payment;
}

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

---

## 4. Kafka Consumer → WebSocket

### 4.1 이벤트 컨슈머

**파일:** `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/consumer/PaymentSoldEventConsumer.java`

```java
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
                log.error("[Kafka] Received null payment sold event");
                throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
            }
            
            log.info("[Kafka] Consumed payment sold event: partition={}, offset={}, seatId={}",
                partition, offset, event.getSeatId());
            
            // WebSocket으로 브로드캐스트
            messagingTemplate.convertAndSend(
                "/topic/seats/" + event.getScheduleId(),
                SeatSoldMessage.builder()
                    .scheduleId(event.getScheduleId())
                    .sectionId(event.getSectionId())
                    .seatId(event.getSeatId())
                    .status("reserved")
                    .build()
            );
            
        } catch (Exception e) {
            log.error("[Kafka] Error processing payment sold event", e);
            throw KafkaRuntimeException.KAFKA_RECEIVE_ERROR();
        }
    }
}
```

### 4.2 WebSocket 메시지 DTO

**파일:** `urmole/src/main/java/com/team_tree/urmole/infrastructure/websocket/dto/SeatSoldMessage.java`

```java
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

### 4.3 KafkaConfig 토픽 추가

**파일:** `urmole/src/main/java/com/team_tree/urmole/infrastructure/messaging/config/KafkaConfig.java`

```java
@Bean
public NewTopic paymentSoldEventsTopic() {
    return TopicBuilder.name("payment-sold-events")
        .partitions(3)
        .replicas(1)
        .build();
}
```

---

## 5. 프론트엔드 구현

### 5.1 SeatStatus 타입 수정

**파일:** `main_view/src/store/dto/Seat.ts`

```typescript
export type SeatStatus = 'available' | 'locked' | 'selected' | 'reserved';  // ✅ 'reserved' 추가
```

### 5.2 Store 수정

**파일:** `main_view/src/store/seatManager/types.ts`

```typescript
export interface SeatManagerState {
    // ... 기존 상태 ...
    reservedSeats: Set<number>;  // ✅ 추가
}

export interface SeatManagerActions {
    // ... 기존 액션 ...
    setReservedSeats: (seatIds: Set<number>) => void;  // ✅ 추가
}
```

**파일:** `main_view/src/store/seatManager/index.ts`

```typescript
const initialState: SeatManagerState = {
    // ... 기존 상태 ...
    reservedSeats: new Set(),  // ✅ 추가
};

export const useSeatManagerStore = create<SeatManagerStore>()(
    devtools(
        (set, get) => ({
            ...initialState,
            
            // ... 기존 액션 ...
            
            // ✅ 추가: reservedSeats 상태 관리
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
        }),
    ),
);
```

**파일:** `main_view/src/store/seatManager/selectors.ts`

```typescript
export const seatManagerSelectors = {
    // ... 기존 selectors ...
    useReservedSeats: () => 
        useSeatManagerStore((state) => state.reservedSeats),
};
```

### 5.2 SeatCard 컴포넌트 수정

**파일:** `main_view/src/components/users/seat-selection/SeatCard.jsx`

```jsx
const SeatCard = ({ seat, onClick }) => {
  const { status, rowName, seatNumber, seatType } = seat;

  const isNonSeat = seatType === 'aisle' || seatType === 'pillar' || seatType === 'entrance';

  const getStatusStyles = () => {
    if (isNonSeat) {
      return 'bg-transparent cursor-default';
    }

    switch (status) {
      case 'selected':
        return 'bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer';
      case 'locked':
        return 'bg-red-200 text-red-800 cursor-not-allowed';
      case 'reserved':  // ✅ 추가
        return 'bg-amber-200 text-amber-800 cursor-not-allowed';
      case 'available':
      default:
        return 'bg-stone-200 text-stone-700 hover:bg-stone-300 cursor-pointer';
    }
  };

  const handleClick = () => {
    // locked와 reserved 모두 클릭 불가
    if (!isNonSeat && status !== 'locked' && status !== 'reserved') {
      onClick();
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`... ${getStatusStyles()}`}
      disabled={status === 'locked' || status === 'reserved' || isNonSeat}
      title={`${rowName}${seatNumber} - ${status}`}
    >
      {getDisplayText()}
    </button>
  );
};
```

### 5.3 범례 수정

**파일:** `main_view/src/components/users/seat-selection/SeatGrid.jsx`

```jsx
const legends = [
  { color: 'bg-stone-200', text: '선택 가능' },
  { color: 'bg-emerald-500', text: '선택한 좌석' },
  { color: 'bg-red-200', text: '선택 중' },
  { color: 'bg-amber-200', text: '이미 예매됨' },  // ✅ 추가
];
```

### 5.4 seatLockService 수정

**파일:** `main_view/src/services/websocket/seatLockService.ts`

```typescript
interface SeatReservedMessage {
  scheduleId: number;
  sectionId: number;
  seatId: number;
  status: 'reserved';
}

export const seatLockService = {
  connect(scheduleId: number) {
    // ... 기존 연결 코드 ...
    
    this.subscription = this.stompClient.subscribe(
      `/topic/seats/${scheduleId}`,
      (message) => {
        const body = JSON.parse(message.body);
        
        // 기존 락 메시지 처리
        if (body.userId && body.seatId) {
          this.handleLockMessage(body);
        }
        
        // ✅ 결제 완료 메시지 처리
        if (body.status === 'reserved' && body.seatId) {
          this.handleReservedMessage(body);
        }
      }
    );
  },

  handleReservedMessage(message: SeatReservedMessage) {
    const { seatId, scheduleId, sectionId } = message;
    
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
};
```

### 5.5 폴링 방식 최신 상태 조회

**파일:** `main_view/src/hooks/seat-selection/useSeat.js`

```typescript
export const useSeat = (scheduleId) => {
  // ... 기존 코드 ...
  
  // ✅ 주기적 상태 조회 (30초 간격)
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
      } catch (error) {
        console.error('[Polling] Failed to fetch seat status:', error);
      }
    }, 30000);
    
    return () => clearInterval(intervalId);
  }, [scheduleId, section?.id]);
  
  // ✅ 섹션 선택 시 즉시 조회
  const handleSectionSelect = useCallback(async (selectedSection) => {
    // ... 기존 코드 ...
    
    // 최신 상태 조회
    try {
      const response = await scheduleSeatApi.getSeatsStatus(
        Number(scheduleId),
        selectedSection.id
      );
      
      const reservedSeatIds = response
        .filter(seat => seat.status === 'sold')
        .map(seat => seat.seatId);
      
      setReservedSeats(new Set(reservedSeatIds));
    } catch (error) {
      console.error('Failed to fetch initial seat status:', error);
    }
    
    // ... 기존 코드 ...
  }, [scheduleId]);
};
```

---

## 6. 전체 흐름

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           결제 완료 시 좌석 비활성화 흐름                  │
└─────────────────────────────────────────────────────────────────────────┘

사용자 A 결제 완료
      │
      ▼
┌─────────────────────┐
│  PaymentService     │
│  - confirmPayment() │
└─────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Kafka 이벤트 발행                                                       │
│  - Topic: payment-sold-events                                          │
│  - Message: { eventId, reservationId, scheduleId, sectionId, seatId }  │
└─────────────────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  PaymentSoldEventConsumer                                               │
│  - Kafka 메시지 수신                                                    │
│  - WebSocket 브로드캐스트                                               │
└─────────────────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  WebSocket 브로드캐스트                                                  │
│  - Destination: /topic/seats/{scheduleId}                               │
│  - Message: { scheduleId, sectionId, seatId, status: "reserved" }      │
└─────────────────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  다른 사용자들 (프론트엔드)                                               │
│  - seatLockService.handleReservedMessage()                              │
│  - store.setReservedSeats()                                             │
│  - UI에 reserved 상태 표시 (amber-200)                                  │
└─────────────────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  폴링 방식 백업 (30초 간격)                                             │
│  - scheduleSeatApi.getSeatsStatus()                                     │
│  - sold 상태 좌석을 reserved로 업데이트                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 7. 상태 값 정의

| 상태 | 의미 | 표시 색상 | 클릭 가능 |
|------|------|-----------|----------|
| `available` | 선택 가능한 좌석 | stone-200 | O |
| `selected` | 현재 사용자가 선택한 좌석 | emerald-500 | O |
| `locked` | 다른 사용자가 선택 중인 좌석 | red-200 | X |
| `reserved` | 결제 완료된 좌석 | amber-200 | X |

---

## 8. 파일 목록

### 백엔드 (Java)
- `ScheduleSeatRepository.java` - DTO 프로젝션 쿼리 추가
- `ScheduleSeatController.java` - 상태 판단 로직 수정
- `PaymentSoldEventMessage.java` - ✨ 새로운 파일
- `PaymentSoldEventProducer.java` - ✨ 새로운 파일
- `PaymentServiceImpl.java` - 이벤트 발행 로직 추가
- `PaymentSoldEventConsumer.java` - ✨ 새로운 파일
- `SeatSoldMessage.java` - ✨ 새로운 파일
- `KafkaConfig.java` - 토픽 설정 추가

### 프론트엔드 (TypeScript/React)
- `main_view/src/store/dto/Seat.ts` - SeatStatus 타입에 'reserved' 추가
- `main_view/src/store/seatManager/types.ts` - reservedSeats 상태 추가
- `main_view/src/store/seatManager/index.ts` - setReservedSeats 액션 추가
- `main_view/src/store/seatManager/selectors.ts` - useReservedSeats 셀렉터 추가
- `main_view/src/components/users/seat-selection/SeatCard.jsx` - reserved 상태 스타일 추가
- `main_view/src/components/users/seat-selection/SeatGrid.jsx` - 범례 추가
- `main_view/src/services/websocket/seatLockService.ts` - handleReservedMessage 추가
- `main_view/src/hooks/seat-selection/useSeat.js` - 폴링 로직 추가

---

## 9. 테스트 시나리오

1. **결제 완료 시 실시간 반영**
   - 사용자 A가 좌석 선택 후 결제 완료
   - 사용자 B 화면에서 해당 좌석이 amber 색상으로 변경
   - 사용자 B가 해당 좌석 클릭 시 반응 없음

2. **폴링 방식 백업**
   - WebSocket 연결이 끊겨도 30초마다 최신 상태 조회
   - 섹션 재선택 시 즉시 최신 상태 반영

3. **상태별 동작 확인**
   - `pending`: 다른 사용자에게 `available`로 표시
   - `paid`: 다른 사용자에게 `reserved`로 표시
   - `refunded`/`cancelled`: 즉시 `available`로 복구
