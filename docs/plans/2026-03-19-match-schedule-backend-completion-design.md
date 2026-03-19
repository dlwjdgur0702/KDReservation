# 매치 스케줄 백엔드 완성 디자인

## 버전 정보
- **버전**: 1.0
- **작성일**: 2026-03-19
- **상태**: Approved
- **작성자**: Claude (superpowers:brainstorming)

---

## 1. 개요

### 1.1 목표
매치 스케줄 백엔드의 미구현 기능을 완성하고 안정성을 강화

### 1.2 대상
- 패키지: `com.team_tree.urmole.domain.match`
- 컨트롤러: `MatchScheduleController`
- 서비스: `MatchScheduleServiceImpl`
- 리포지토리: `MatchScheduleRepositoryImpl`

---

## 2. Step 1: 안정성 강화

### 2.1 DTO 검증 어노테이션 추가

#### ScheduleCreateDTO
```java
@NotNull(message = "경기일은 필수입니다")
private LocalDateTime matchDate;

@NotBlank(message = "제목은 필수입니다")
private String title;

@NotNull(message = "홈팀은 필수입니다")
private Long homeTeamId;

@NotNull(message = "어웨이팀은 필수입니다")
private Long awayTeamId;

@NotNull(message = "경기장은 필수입니다")
private Long stadiumId;
```

#### MatchScheduleUpdateDTO
```java
// 부분 업데이트 지원 - 모든 필드 선택적

@FutureOrPresent(message = "경기일은 현재 또는 미래여야 합니다")
private LocalDateTime matchDate;

private String title;
private Long homeTeamId;
private Long awayTeamId;
private Long stadiumId;
```

### 2.2 비즈니스 로직 검증

#### 홈팀/어웨이팀 중복 검증
- `MatchScheduleServiceImpl.create()` 메서드에 검증 로직 추가
- `MatchScheduleServiceImpl.update()` 메서드에 검증 로직 추가

```java
if (dto.getHomeTeamId().equals(dto.getAwayTeamId())) {
    throw MatchScheduleRuntimeException.SAME_TEAM_NOT_ALLOWED();
}
```

### 2.3 예외 코드 확장

#### MatchScheduleErrorCode 추가
```java
SAME_TEAM_NOT_ALLOWED("홈팀과 어웨이팀은 같을 수 없습니다", HttpStatus.BAD_REQUEST),
```

---

## 3. Step 2: 완결성 확보

### 3.1 컨트롤러 엔드포인트 활성화

#### PUT /api/matches/schedules/{id}
```java
@PutMapping("/{id}")
public ResponseEntity<MatchSchedule> update(
    @PathVariable Long id,
    @Valid @RequestBody MatchScheduleUpdateDTO updateDTO
) {
    return ResponseEntity.ok(matchScheduleService.update(id, updateDTO));
}
```

#### DELETE /api/matches/schedules/{id}
```java
@DeleteMapping("/{id}")
public ResponseEntity<Void> delete(@PathVariable Long id) {
    matchScheduleService.delete(id);
    return ResponseEntity.noContent().build();
}
```

### 3.2 응답 방식
- 도메인 모델(`MatchSchedule`)을 그대로 반환
- 별도의 ResponseDTO는 생성하지 않음

---

## 4. Step 3: 개선

### 4.1 리포지토리 TODO 정리

#### MatchScheduleRepositoryImpl

**제거할 TODO 주석**:
- Line 38-41: 정렬 문제 관련 (기본 동작으로 유지)
- Line 85-86: 쿼리 효율성 관련 (PageableExecutionUtils는 정상 패턴)
- Line 120: NPE 관련 (QueryDSL fetch()는 null 반환하지 않음)

### 4.2 정렬 동작 명문화
- 키워드 검색 시 `createdAt desc` 기본 정렬
- 정렬 가능 필드: id, title, matchDate, createdAt, updatedAt

---

## 5. API 스펙

### 5.1 엔드포인트 요약

| 메서드 | 경로 | 설명 | 상태 |
|--------|------|------|------|
| GET | /api/matches/schedules | 검색/목록 | ✅ |
| GET | /api/matches/schedules/{id} | 단건 조회 | ✅ |
| POST | /api/matches/schedules | 생성 | ✅ |
| PUT | /api/matches/schedules/{id} | 수정 | ⚠️ 활성화 필요 |
| DELETE | /api/matches/schedules/{id} | 삭제 | ⚠️ 활성화 필요 |

### 5.2 검증 규칙

| DTO | 필드 | 규칙 |
|-----|------|------|
| ScheduleCreateDTO | matchDate | @NotNull |
| ScheduleCreateDTO | title | @NotBlank |
| ScheduleCreateDTO | homeTeamId | @NotNull |
| ScheduleCreateDTO | awayTeamId | @NotNull |
| ScheduleCreateDTO | stadiumId | @NotNull |
| MatchScheduleUpdateDTO | matchDate | @FutureOrPresent |
| 비즈니스 로직 | homeTeamId vs awayTeamId | 서로 다른 팀 |

---

## 6. 파일 변경 목록

### 6.1 수정할 파일
1. `interfaces/dto/request/match_schedule/ScheduleCreateDTO.java`
2. `interfaces/dto/request/match_schedule/MatchScheduleUpdateDTO.java`
3. `global/error/code/impl/MatchScheduleErrorCode.java`
4. `domain/match/service/MatchScheduleServiceImpl.java`
5. `interfaces/rest/match/MatchScheduleController.java`
6. `domain/match/repository/MatchScheduleRepositoryImpl.java`

### 6.2 변경 없음
- 도메인 모델 (`MatchSchedule`, `Match`)
- 엔티티 (`MatchScheduleEntity`)
- 리포지토리 인터페이스 (`MatchScheduleRepository`)
- 서비스 인터페이스 (`MatchScheduleService`)

---

## 7. 테스트 검증 항목

### 7.1 검증 테스트
- [ ] 필수 필드 누락 시 400 에러
- [ ] 홈팀=어웨이팀 시 400 에러
- [ ] 과거 경기일 시 400 에러 (update만)

### 7.2 기능 테스트
- [ ] PUT 요청으로 수정 성공
- [ ] DELETE 요청으로 soft delete 성공
- [ ] 이미 삭제된 항목 수정/删除 시 404 에러

### 7.3 검색 테스트
- [ ] 기존 검색 기능 동작 확인

---

## 8. 참고 문서
- 기존 코드: `urmole/src/main/java/com/team_tree/urmole/domain/match/`
- UI 디자인: `docs/plans/2026-03-08-match-schedule-list-ui-design.md`
- 상세 페이지 디자인: `docs/plans/2026-03-09-match-schedule-detail-page-design.md`
