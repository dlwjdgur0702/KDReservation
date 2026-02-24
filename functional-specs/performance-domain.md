# Performance Domain (공연 도메인)

## Overview

공연 도메인은 공연 정보, 회차, 공연장, 구역 정보를 관리합니다.

## Function List

| Function ID | Name | Description |
|-------------|------|-------------|
| P-01 | 공연 목록 조회 | 전체 공연 목록 조회 (페이지네이션, 필터) |
| P-02 | 공연 상세 조회 | 특정 공연의 상세 정보 조회 |
| P-03 | 회차 목록 조회 | 공연별 회차 목록 조회 |
| P-04 | 회차 상세 조회 | 특정 회차의 상세 정보 조회 |
| P-05 | 섹션 목록 조회 | 회차별 좌석 섹션 목록 조회 |
| P-06 | 섹션별 잔여 좌석 조회 | 특정 섹션의 잔여 좌석 수 조회 |
| P-07 | 인기 구역 조회 | 실시간 인기 구역 정보 조회 |

## Detailed Functions

### P-01 공연 목록 조회 (Performance List)

| 항목 | 내용 |
|-----|------|
| **목적** | 전체 공연 목록 제공 |
| **사전 조건** | - |
| **정상 흐름** | 1. 사용자가 목록 조회 요청 (페이지, 사이즈, 카테고리, 정렬 옵션)<br>2. 시스템이 조건에 맞는 공연 조회<br>3. 시스템이 총 개수와 함께 목록 반환 |
| **예외 흐름** | 1-a. 잘못된 파라미터: "올바르지 않은 조회 조건입니다" 반환 |
| **사후 조건** | - |
| **API** | `GET /api/performances?page=0&size=20&category=MUSICAL&sort=latest` |

**Request Parameters:**
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|:----:|------|
| page | number | N | 페이지 번호 (default: 0) |
| size | number | N | 페이지 크기 (default: 20, max: 100) |
| category | string | N | 카테고리 (MUSICAL, CONCERT, SPORTS, etc.) |
| sort | string | N | 정렬 (latest, popular, price-asc, price-desc) |
| keyword | string | N | 검색 키워드 (제목) |

### P-02 공연 상세 조회 (Performance Detail)

| 항목 | 내용 |
|-----|------|
| **목적** | 특정 공연의 상세 정보 제공 |
| **사전 조건** | - |
| **정상 흐름** | 1. 사용자가 공연 ID로 상세 조회 요청<br>2. 시스템이 공연 정보 조회<br>3. 시스템이 연관 정보 (공연장, 환불 규정) 함께 반환 |
| **예외 흐름** | 2-a. 존재하지 않는 공연: "존재하지 않는 공연입니다" 반환 |
| **사후 조건** | - |
| **API** | `GET /api/performances/{id}` |

**Response:**
```json
{
  "id": 1,
  "title": "뮤지컬 ⟨영웅⟩",
  "category": "MUSICAL",
  "venue": {
    "id": 1,
    "name": "예술의전당 오페라극장",
    "address": "서울시 서초구 ..."
  },
  "startDate": "2026-03-01",
  "endDate": "2026-06-30",
  "refundPolicies": [
    {"daysBefore": 10, "refundRate": 0, "description": "공연 10일 전"},
    {"daysBefore": 7, "refundRate": 10, "description": "공연 7일 전"}
  ]
}
```

### P-07 인기 구역 조회 (Popular Sections)

| 항목 | 내용 |
|-----|------|
| **목적** | 실시간 인기 구역 정보 제공 (좌석 선택 UI 표시용) |
| **사전 조건** | - |
| **정상 흐름** | 1. 사용자가 회차 ID로 인기 구역 조회 요청<br>2. 시스템이 Redis에서 인기도 점수 조회<br>3. 시스템이 구역별 인기도 반환 |
| **예외 흐름** | 1-a. 존재하지 않는 회차: "존재하지 않는 회차입니다" 반환 |
| **사후 조건** | - |
| **API** | `GET /api/schedules/{scheduleId}/sections/popularity` |

**Response:**
```json
[
  {"sectionId": 1, "sectionName": "VIP석", "popularityScore": 85, "color": "red"},
  {"sectionId": 2, "sectionName": "R석", "popularityScore": 65, "color": "yellow"},
  {"sectionId": 3, "sectionName": "S석", "popularityScore": 25, "color": "green"}
]
```

**Popularity Color Scale:**
| 인기도 | 색상 | HEX |
|-------|------|-----|
| 0~30 | 녹색 | #4CAF50 |
| 31~60 | 노란색 | #FFC107 |
| 61~100 | 빨간색 | #F44336 |

## Data Model

```sql
venues (id, name, address, total_seats, created_at, updated_at)
performances (id, title, venue_id, category, start_date, end_date, created_at, updated_at)
performance_schedules (id, performance_id, schedule_date, total_seats, available_seats, created_at, updated_at)
seat_sections (id, venue_id, name, floor, price_multiplier, popularity_score)
refund_policies (id, performance_id, days_before_event, refund_rate, description)
```

## Business Rules

| Rule ID | Rule | Description |
|---------|------|-------------|
| BR-P-01 | 과거 회차 비노출 | 이미 지난 회차는 목록에서 제외 |
| BR-P-02 | 매진 회차 표시 | 잔여 좌석 0인 회차는 '매진' 표시 |
| BR-P-03 | 인기도 실시간 계산 | 최근 1시간 선택 수 기반 실시간 업데이트 |
