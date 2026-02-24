# Seat Domain (좌석 도메인)

## Overview

좌석 도메인은 좌석 조회, 잠금/해제, 실시간 상태 동기화를 담당합니다. 동시성 제어의 핵심 도메인입니다.

## Function List

| Function ID | Name | Description |
|-------------|------|-------------|
| S-01 | 전체 좌석 조회 | 회차별 전체 좌석 목록 조회 |
| S-02 | 섹션별 좌석 조회 | 특정 섹션의 좌석 목록 조회 |
| S-03 | 좌석 잠금 | 좌석 선택 시 잠금 처리 |
| S-04 | 좌석 잠금 해제 | 선택 취소 시 잠금 해제 |
| S-05 | 좌석 상태 브로드캐스트 | 좌석 상태 변경 시 실시간 알림 |
| S-06 | 만료된 잠금 정리 | 주기적으로 만료된 잠금 정리 |
| S-07 | 인기도 업데이트 | 좌석 선택 시 인기도 실시간 업데이트 |

## Detailed Functions

### S-03 좌석 잠금 (Lock Seats) - Core Function

| 항목 | 내용 |
|-----|------|
| **목적** | 사용자가 좌석을 선택할 때 다른 사용자의 동시 선택을 방지 |
| **사전 조건** | 로그인 상태, 좌석이 AVAILABLE 상태 |
| **정상 흐름** | 1. 사용자가 좌석 ID 목록으로 잠금 요청<br>2. 시스템이 회차별 예약 수량 제한 확인 (최대 4매)<br>3. 시스템이 Redis 분산 락 획득 시도 (SET NX + PX 600000)<br>4. 시스템이 DB에서 좌석 상태 확인 및 업데이트 (낙관적 락)<br>5. 시스템이 Redis 캐시 업데이트<br>6. 시스템이 WebSocket으로 상태 변경 브로드캐스트<br>7. 시스템이 인기도 업데이트 |
| **예외 흐름** | 2-a. 수량 초과: "1인당 최대 4매까지 예약 가능합니다" 반환<br>3-a. 이미 잠금된 좌석: "이미 선택된 좌석입니다" 반환<br>4-a. DB 업데이트 실패 (낙관적 락 충돌): 3회 재시도 후 실패 시 "좌석 잠금에 실패했습니다. 다시 시도해주세요" 반환 |
| **사후 조건** | 좌석이 LOCKED 상태로 변경되고, 10분 TTL 설정됨 |
| **API** | `POST /api/seats/lock` |

**Request:**
```json
{
  "scheduleId": 123,
  "seatIds": [1001, 1002, 1003, 1004]
}
```

**Response:**
```json
{
  "lockedSeats": [
    {"seatId": 1001, "status": "LOCKED", "expiresAt": "2026-02-24T15:30:00"},
    {"seatId": 1002, "status": "LOCKED", "expiresAt": "2026-02-24T15:30:00"},
    {"seatId": 1003, "status": "LOCKED", "expiresAt": "2026-02-24T15:30:00"},
    {"seatId": 1004, "status": "LOCKED", "expiresAt": "2026-02-24T15:30:00"}
  ],
  "lockExpiresAt": "2026-02-24T15:30:00",
  "totalAmount": 240000
}
```

### S-04 좌석 잠금 해제 (Unlock Seats)

| 항목 | 내용 |
|-----|------|
| **목적** | 사용자가 좌석 선택을 취소할 때 잠금 해제 |
| **사전 조건** | 로그인 상태, 좌석이 본인에게 잠긴 상태 |
| **정상 흐름** | 1. 사용자가 좌석 ID 목록으로 잠금 해제 요청<br>2. 시스템이 잠금 소유자 확인<br>3. 시스템이 Redis 락 해제<br>4. 시스템이 DB에서 좌석 상태를 AVAILABLE로 복구<br>5. 시스템이 Redis 캐시 업데이트<br>6. 시스템이 WebSocket으로 상태 변경 브로드캐스트 |
| **예외 흐름** | 2-a. 잠금 소유자 불일치: "잠금을 해제할 권한이 없습니다" 반환<br>2-b. 이미 다른 사용자가 예약한 좌석: "이미 예약된 좌석입니다" 반환 |
| **사후 조건** | 좌석이 AVAILABLE 상태로 복구됨 |
| **API** | `DELETE /api/seats/unlock` |

**Request:**
```json
{
  "scheduleId": 123,
  "seatIds": [1003, 1004]
}
```

### S-06 만료된 잠금 정리 (Cleanup Expired Locks) - Background Job

| 항목 | 내용 |
|-----|------|
| **목적** | 결제 타이머 만료로 인한 잠금 자동 해제 |
| **사전 조건** | - |
| **정상 흐름** | 1. 스케줄러가 30초마다 실행<br>2. 시스템이 만료된 락 찾기 (Redis 키 자동 소거 확인)<br>3. 시스템이 DB에서 LOCKED 상태이나 락이 만료된 좌석 찾기<br>4. 시스템이 해당 좌석을 AVAILABLE로 복구<br>5. 시스템이 WebSocket으로 상태 변경 브로드캐스트 |
| **예외 흐름** | - |
| **사후 조건** | 만료된 잠금이 정리됨 |
| **구현** | `@Scheduled(fixedRate = 30000)` |

## Concurrency Control Mechanism

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        이중 장치: Redis + DB                            │
└─────────────────────────────────────────────────────────────────────────┘

     [요청]                [1차 방어]              [2차 방어]
        │                       │                       │
        ▼                       ▼                       ▼
   사용자 A  ──────▶  Redis SET NX    ──────▶  DB UPDATE (낙관적 락)
        │               (분산 락)                (version 컬럼)
        │                       │                       │
        │                       ▼                       ▼
        │                  락 획득 성공         version 일치 시
        │                       │                   업데이트 성공
        │                       │                       │
        │                       ◀───────────────────────┘
        │                       │
        ▼                       ▼
   사용자 B  ──────▶  Redis SET NX 실패  ◀───  "이미 선택된 좌석"
```

**Failure Recovery:**
| 시나리오 | 대응 방안 |
|---------|----------|
| Redis 다운 | DB 낙관적 락만으로 동작 (재시도 3회) |
| DB 충돌 | 낙관적 락 충돌 시 3회 재시도 후 실패 반환 |
| 네트워크 지연 | 타임아웃 3초, 재시도 후 실패 반환 |

## Redis Data Structure

```redis
# 좌석 락 (10분 TTL)
seat:lock:{schedule_id}:{seat_id} = {user_id}

# 좌석 상태 캐시
seat:status:{schedule_id} = HASH {
  {seat_id}: "AVAILABLE|LOCKED|SOLD"
}

# 공연별 잔여 좌석 수
schedule:available:{schedule_id} = 1523

# 인기 구역 점수
section:popularity:{schedule_id}:{section_id} = 85

# 사용자별 예약 수량 제한 확인
user:reservation:count:{user_id}:{schedule_id} = 3
```

## WebSocket Broadcast

| Destination | Purpose | Payload |
|-------------|---------|---------|
| `/topic/seats/{scheduleId}` | 좌석 상태 변경 | `{seatId, status, userId}` |
| `/topic/sections/{scheduleId}/popularity` | 인기 구역 업데이트 | `{sectionId, popularityScore, color}` |
| `/topic/schedule/{scheduleId}` | 회차 정보 업데이트 | `{availableSeats, totalSeats}` |

## Data Model

```sql
seats (id, schedule_id, section_id, row_name, seat_number, price, status, locked_at, locked_by, version)
```

**Status Enum:**
| Value | Description |
|-------|-------------|
| AVAILABLE | 예약 가능 |
| LOCKED | 잠금됨 (다른 사용자 선택 중) |
| SOLD | 예약됨 (결제 완료) |

## Business Rules

| Rule ID | Rule | Description |
|---------|------|-------------|
| BR-S-01 | 잠금 유효기간 | 10분 |
| BR-S-02 | 1인당 예약 수량 제한 | 회차별 최대 4매 |
| BR-S-03 | 재시도 횟수 | 낙관적 락 충돌 시 3회 재시도 |
| BR-S-04 | 만료된 잠금 정리 주기 | 30초 |
| BR-S-05 | 인기도 계산 | (최근 1시간 선택 수) / 섹션 총 좌석수 × 100 |
