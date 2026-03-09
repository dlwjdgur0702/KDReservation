# 경기 일정 추가 페이지 설계

## 개요

경기 일정 목록 페이지의 "새 일정 등록" 버튼을 통해 접근하는 일정 추가 페이지를 구현한다.

## 아키텍처

### 파일 구조
```
main_view/src/
├── pages/admin/schedules/
│   └── AddPage.jsx         (신규 - 페이지 래퍼)
├── components/schedules/
│   └── ScheduleForm.jsx    (신규 - 재사용 가능한 폼)
├── router/admin/children/
│   └── scheduleRouter.jsx  (수정 - new 경로 추가)
└── apis/
    └── schedule.js         (기존 - createSchedule 사용)
```

## 백엔드 DTO

### MatchScheduleCreateDTO
```java
{
  matchDate: LocalDateTime,    // 경기 일시
  title: String,               // 제목
  homeTeamId: Long,            // 홈 팀 ID
  awayTeamId: Long,            // 어웨이 팀 ID
  stadiumId: Long              // 경기장 ID
}
```

### 프론트엔드 전송 데이터
```js
{
  matchDate: "2026-03-15T14:30:00",  // ISO 8601 형식
  title: "삼성 vs KIA",
  homeTeamId: 1,
  awayTeamId: 2,
  stadiumId: 3
}
```

## 컴포넌트 구조

### AddPage.jsx
- 역할: 페이지 래퍼, 레이아웃, 데이터 로딩
- 상태: teams, stadiums, loading, error
- 렌더링: 헤더, ErrorMessage, ScheduleForm

### ScheduleForm.jsx
- 역할: 폼 입력, 유효성 검사, 제출 로직
- Props: teams, stadiums, onSubmit, onCancel
- 상태: formData, fieldErrors

## 필드 구조

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| title | text | O | 경기 제목 |
| homeTeamId | select | O | 홈 팀 (드롭다운) |
| awayTeamId | select | O | 어웨이 팀 (드롭다운) |
| stadiumId | select | O | 경기장 (드롭다운) |
| matchDate | datetime-local | O | 경기 일시 |

## 유효성 검사

1. **빈 값 체크** - 모든 필드 필수
2. **홈/어웨이 팀 다름 체크** - 같은 팀 선택 불가
3. **과거 날짜 방지** - 현재 시간 이후만 선택 가능

## 데이터 흐름

```
1. AddPage 마운트
   ↓
2. useEffect로 teams, stadiums 조회
   ↓
3. ScheduleForm에 데이터 전달
   ↓
4. 사용자 입력 → useState 관리
   ↓
5. 제출 클릭 → 유효성 검사
   ↓
6. 검사 통과 → createSchedule API 호출
   ↓
7. 성공 → navigate('/admin/schedules')
   ↓
8. 실패 → setError 에러 메시지 표시
```

## 에러 처리

- API 실패 시 ErrorMessage 컴포넌트로 표시
- 버튼 로딩 상태 표시 (스피너)
- 제출 중 모든 입력 비활성화
