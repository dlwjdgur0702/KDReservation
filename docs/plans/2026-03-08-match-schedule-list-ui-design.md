# 경기 일정(Match Schedule) 관리 페이지 UI 디자인

## 버전 정보
- **버전**: 1.0
- **작성일**: 2026-03-08
- **작성자**: Claude (superpowers:brainstorming)

---

## 1. 개요

### 1.1 목표
관리자 포털에서 경기 일정(Match Schedule)을 검색, 필터링, 정렬하여 관리할 수 있는 목록 페이지 UI 구현

### 1.2 경로
- **페이지 경로**: `/admin/schedules`
- **API 엔드포인트**: `GET /api/schedules/`

### 1.3 범위
- 검색 기능: 키워드, 제목 검색
- 필터 기능: 홈팀, 어웨이팀, 경기장, 생성일 범위
- 정렬 기능: 정렬 필드 + 오름/내림차순
- 페이징: 페이지 네비게이션

---

## 2. UI 구조

### 2.1 페이지 레이아웃

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  [AdminLayout - Sidebar]                                                   │
│  ┌───────────────┐  ┌───────────────────────────────────────────────────┐  │
│  │               │  │  헤더: 경기 일정 관리          [+ 새 일정 등록]    │  │
│  │   Sidebar     │  ├───────────────────────────────────────────────────┤  │
│  │               │  │  검색 & 필터 섹션                                 │  │
│  │  - 대시보드    │  │  - 키워드 검색                                    │  │
│  │  - 팀 관리    │  │  - 홈팀/어웨이팀/경기장 필터                      │  │
│  │  - 경기장 관리 │  │  - 생성일 범위                                    │  │
│  │  - 경기 일정 ◆│  │  - 정렬 옵션                                      │  │
│  │  - 사용자 관리 │  │  - 검색/초기화 버튼                              │  │
│  │  - 예약 관리   │  ├───────────────────────────────────────────────────┤  │
│  │  - 결제 관리   │  │  데이터 테이블                                    │  │
│  │               │  │  - ID, 제목, 팀, 경기장, 일시, 상태, 액션        │  │
│  │               │  ├───────────────────────────────────────────────────┤  │
│  │               │  │  페이징                                          │  │
│  └───────────────┘  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 검색 & 필터 섹션

| 요소 | 설명 |
|------|------|
| 키워드 검색 | 텍스트 입력 - 제목/키워드로 검색 |
| 홈팀 필터 | 드롭다운 - 팀 목록에서 선택 |
| 어웨이팀 필터 | 드롭다운 - 팀 목록에서 선택 |
| 경기장 필터 | 드롭다운 - 경기장 목록에서 선택 |
| 생성일 시작 | Date picker |
| 생성일 종료 | Date picker |
| 정렬 필드 | 드롭다운 (생성일, 경기일 등) |
| 정렬 방향 | 토글 (오름차순/내림차순) |
| 검색 버튼 | primary 색상 버튼 |
| 초기화 버튼 | secondary 버튼 |

### 2.3 데이터 테이블

| 컬럼 | 설명 | 너비 |
|------|------|------|
| ID | 일련 번호 | 60px |
| 제목 | 홈팀 vs 어웨이팀 | 200px |
| 홈팀 | 홈팀 이름 | 100px |
| 어웨이팀 | 어웨이팀 이름 | 100px |
| 경기장 | 경기장 이름 | 100px |
| 경기일시 | YYYY.MM.DD HH:mm | 120px |
| 상태 | 진행중/종료/예정 (배지) | 80px |
| 액션 | 수정/삭제 버튼 | 100px |

---

## 3. API 스펙

### 3.1 검색 요청

```http
GET /api/schedules/?keyword={keyword}&title={title}&homeTeamId={homeTeamId}&awayTeamId={awayTeamId}&stadiumId={stadiumId}&createdAfter={createdAfter}&createdBefore={createdBefore}&sort={sort}&isDesc={isDesc}&page={page}&size={size}
```

### 3.2 요청 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|:----:|------|
| keyword | string | N | 키워드 검색 |
| title | string | N | 제목 검색 |
| homeTeamId | Long | N | 홈팀 ID |
| awayTeamId | Long | N | 어웨이팀 ID |
| stadiumId | Long | N | 경기장 ID |
| createdAfter | LocalDateTime | N | 생성일 시작 |
| createdBefore | LocalDateTime | N | 생성일 종료 |
| sort | string | N | 정렬 필드 |
| isDesc | boolean | N | 내림차순 여부 |
| page | int | N | 페이지 번호 (기본값: 0) |
| size | int | N | 페이지 크기 (기본값: 10) |

### 3.3 응답 형태

```json
{
  "content": [
    {
      "id": 1,
      "matchDate": "2026-03-15T14:00:00",
      "homeTeam": { "id": 1, "name": "홈팀" },
      "awayTeam": { "id": 2, "name": "어웨이팀" },
      "stadium": { "id": 1, "name": "잠실야구장" }
    }
  ],
  "totalElements": 100,
  "totalPages": 10,
  "currentPage": 0
}
```

---

## 4. 스타일 가이드

### 4.1 색상 (Tailwind config 참조)

| 용도 | 색상 | 클래스 |
|------|------|--------|
| Primary | #84B179 | `bg-primary`, `text-primary` |
| Primary Hover | #6E9F64 | `bg-primary-hover` |
| Dark BG | #0F172A | `bg-dark-bg` |
| Dark Surface | #1E293B | `bg-dark-surface` |
| Dark Border | #334155 | `border-dark-border` |

### 4.2 재사용 컴포넌트

- `SectionCard`: 섹션 카드 래퍼
- `Icons`: 아이콘 컴포넌트
- `ErrorMessage`: 에러 메시지 표시
- `FormButtonGroup`: 버튼 그룹

### 4.3 애니메이션

- `fade-in-up`: 페이지 진입 애니메이션
- `fade-in`: 요소 페이드인

---

## 5. 상태 관리

### 5.1 필요한 상태

| 상태 | 타입 | 초기값 | 설명 |
|------|------|--------|------|
| schedules | array | [] | 경기 일정 목록 |
| loading | boolean | false | 로딩 상태 |
| error | string | null | 에러 메시지 |
| keyword | string | "" | 검색 키워드 |
| title | string | "" | 제목 검색 |
| homeTeamId | string | "" | 홈팀 필터 |
| awayTeamId | string | "" | 어웨이팀 필터 |
| stadiumId | string | "" | 경기장 필터 |
| createdAfter | string | "" | 생성일 시작 |
| createdBefore | string | "" | 생성일 종료 |
| sort | string | "createdAt" | 정렬 필드 |
| isDesc | boolean | true | 내림차순 여부 |
| page | number | 0 | 현재 페이지 |
| size | number | 10 | 페이지 크기 |
| totalPages | number | 0 | 전체 페이지 수 |

### 5.2 파생 데이터

| 데이터 | 계산식 |
|--------|--------|
| 경기 상태 | 경기일 기준 (과제: 종료, 오늘: 진행중, 미래: 예정) |
| 제목 포맷 | `${홈팀} vs ${어웨이팀}` |

---

## 6. 사용자 액션

| 액션 | 동작 |
|------|------|
| 검색 버튼 클릭 | page=0으로 리셋 후 검색 API 호출 |
| 초기화 버튼 클릭 | 모든 필터 초기화 후 검색 |
| 정렬 변경 | page=0으로 리셋 후 검색 |
| 페이지 변경 | 해당 페이지 검색 API 호출 |
| 수정 버튼 | 수정 페이지로 이동 (`/admin/schedules/:id/edit`) |
| 삭제 버튼 | 삭제 확인 모달 후 삭제 API 호출 |

---

## 7. 향후 확장 (Phase 2)

- 일괄 선택/삭제 기능
- 엑셀 다운로드
- 날짜별 그룹핑 뷰
- 캘린더 뷰

---

## 8. 참고 문서

- PRD: `docs/app-plans/01-PRD.md`
- 와이어프레임: `docs/app-plans/04-Wireframe.md` (2.2, 2.3 섹션)
- API 명세: `docs/app-plans/08-API-Specification.md`
- 백엔드 DTO: `urmole/.../MatchScheduleSearchDTO.java`
