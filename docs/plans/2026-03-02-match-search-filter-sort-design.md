# Match 검색/필터/정렬 기능 설계

**날짜:** 2026-03-02
**작성자:** Claude
**상태:** 설계 승인됨

---

## 1. 개요

Match 모듈에 검색, 필터, 정렬 기능을 추가하여 사용자가 원하는 조건으로 경기 목록을 조회할 수 있도록 합니다.

### 1.1 목표

- 통합 검색 (keyword)
- 개별 필드별 검색 (title, homeTeam, awayTeam, venue)
- 날짜 범위 필터링 (createdAt 기반)
- 다중 정렬 지원

### 1.2 접근법

**Query String (GET) + JPA Specification 패턴**

- RESTful 표준 준수
- HTTP 캐싱 활용 가능
- Specification으로 동적 쿼리 깔끔하게 구현

---

## 2. API 설계

### 2.1 엔드포인트

```
GET /api/matches/search
```

### 2.2 요청 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| `keyword` | String | N | title + homeTeam.name + awayTeam.name + venue.name 통합 검색 |
| `title` | String | N | 경기명 검색 |
| `homeTeamId` | Long | N | 홈팀 ID 필터 |
| `awayTeamId` | Long | N | 어웨이팀 ID 필터 |
| `venueId` | Long | N | 경기장 ID 필터 |
| `createdAfter` | LocalDateTime | N | 생성일 시작 범위 |
| `createdBefore` | LocalDateTime | N | 생성일 종료 범위 |
| `sort` | String | N | 정렬 조건 (예: "createdAt,desc") |
| `page` | Integer | N | 페이지 번호 (기본값: 0) |
| `size` | Integer | N | 페이지 크기 (기본값: 10) |

### 2.3 응답

```json
{
  "content": [
    {
      "id": 1,
      "title": "한화 vs 롯데",
      "homeTeam": { "id": 1, "name": "한화" },
      "awayTeam": { "id": 2, "name": "롯데" },
      "venue": { "id": 1, "name": "한화생명이글파크" },
      "createdAt": "2024-01-01T10:00:00",
      "updatedAt": "2024-01-01T10:00:00"
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 100,
  "totalPages": 10
}
```

---

## 3. 아키텍처

### 3.1 계층 구조

```
┌─────────────────────────────────────────────────────────────────┐
│                         Controller 계층                          │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ MatchController                                         │    │
│  │  - GET /api/matches/search                             │    │
│  │  - @RequestParam으로 자동 바인딩                        │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                          Service 계층                           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ MatchService.search()                                   │    │
│  │  - DTO 검증                                              │    │
│  │  - Specification 조립                                    │    │
│  │  - Pageable 생성                                         │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Repository 계층                           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ MatchRepositoryCustom                                   │    │
│  │  - searchWithFilters(Specification, Pageable)           │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Specification 계층                          │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ MatchSpecification                                      │    │
│  │  - withKeyword()                                        │    │
│  │  - withTitle()                                          │    │
│  │  - withHomeTeamId()                                     │    │
│  │  - withAwayTeamId()                                     │    │
│  │  - withVenueId()                                        │    │
│  │  - createdBetween()                                     │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 파일 구조

```
urmole/src/main/java/com/team_tree/urmole/
├── domain/match/
│   ├── specification/
│   │   └── MatchSpecification.java          [신규]
│   └── repository/
│       ├── MatchRepository.java             [수정: Custom 상속 추가]
│       ├── MatchRepositoryCustom.java       [신규]
│       └── MatchRepositoryCustomImpl.java   [신규]
├── interfaces/
│   ├── dto/request/match/
│   │   └── MatchSearchRequestDTO.java       [신규]
│   └── rest/match/
│       └── MatchController.java             [수정: /search 엔드포인트 추가]
└── global/error/code/impl/
    └── MatchErrorCode.java                  [수정: 에러 코드 추가]
```

---

## 4. 상세 설계

### 4.1 MatchSearchRequestDTO

```java
@Getter
public class MatchSearchRequestDTO {
    private String keyword;
    private String title;
    private Long homeTeamId;
    private Long awayTeamId;
    private Long venueId;

    @DateTimeFormat(iso = ISO.DATE_TIME)
    private LocalDateTime createdAfter;

    @DateTimeFormat(iso = ISO.DATE_TIME)
    private LocalDateTime createdBefore;

    private String sort;
}
```

### 4.2 MatchSpecification

```java
public class MatchSpecification {
    public static Specification<Match> withKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null) return cb.conjunction();

            // title, homeTeam.name, awayTeam.name, venue.name으로 LIKE 검색
            // Join 사용하여 연관 엔티티 검색
        };
    }

    public static Specification<Match> withTitle(String title) { }
    public static Specification<Match> withHomeTeamId(Long homeTeamId) { }
    public static Specification<Match> withAwayTeamId(Long awayTeamId) { }
    public static Specification<Match> withVenueId(Long venueId) { }

    public static Specification<Match> createdBetween(LocalDateTime after, LocalDateTime before) {
        return (root, query, cb) -> {
            if (after == null && before == null) return cb.conjunction();
            if (after == null) return cb.lessThanOrEqualTo(root.get("createdAt"), before);
            if (before == null) return cb.greaterThanOrEqualTo(root.get("createdAt"), after);
            return cb.between(root.get("createdAt"), after, before);
        };
    }
}
```

### 4.3 Service 계층 로직

```java
@Override
public PageResponseDTO<MatchRespDTO> search(MatchSearchRequestDTO searchDTO, PageRequestDTO pageDTO) {
    // 1. 날짜 범위 검증
    if (searchDTO.getCreatedAfter() != null && searchDTO.getCreatedBefore() != null) {
        if (searchDTO.getCreatedAfter().isAfter(searchDTO.getCreatedBefore())) {
            throw MatchRuntimeException.invalidDateRange();
        }
    }

    // 2. Specification 조립
    Specification<Match> spec = Specification.where(null);
    if (searchDTO.getKeyword() != null) {
        spec = spec.and(MatchSpecification.withKeyword(searchDTO.getKeyword()));
    }
    // ... 나머지 조건들

    // 3. Pageable 생성 (정렬 포함)
    Pageable pageable = PageRequest.of(pageDTO.getPage(), pageDTO.getSize());

    // 4. 검색 실행
    Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

    // 5. DTO 변환
    List<MatchRespDTO> dtoList = result.stream()
        .map(match -> modelMapper.map(match, MatchRespDTO.class))
        .toList();

    return new PageResponseDTO<>(dtoList, pageDTO, result.getNumberOfElements());
}
```

---

## 5. 에러 핸들링

### 5.1 에러 코드 추가

`MatchErrorCode` enum에 추가:

```java
INVALID_DATE_RANGE(HttpStatus.BAD_REQUEST, "createdAfter must be before createdBefore"),
INVALID_SORT_FIELD(HttpStatus.BAD_REQUEST, "invalid sort field"),
INVALID_TEAM_ID(HttpStatus.BAD_REQUEST, "team not found"),
INVALID_VENUE_ID(HttpStatus.BAD_REQUEST, "venue not found")
```

### 5.2 MatchRuntimeException 팩토리 메서드 추가

```java
public static MatchRuntimeException invalidDateRange() {
    return new MatchRuntimeException(MatchErrorCode.INVALID_DATE_RANGE);
}

public static MatchRuntimeException invalidSortField() {
    return new MatchRuntimeException(MatchErrorCode.INVALID_SORT_FIELD);
}
```

---

## 6. 테스트 전략

### 6.1 단위 테스트

- **MatchSpecificationTests**: 각 조건별 단위 테스트, null 처리
- **MatchSearchRequestDTOTests**: 정렬 파라미터 파싱 테스트

### 6.2 통합 테스트

- **MatchControllerTests**: `/search` 엔드포인트 통합 테스트
  - keyword 검색
  - 날짜 범위 필터
  - 잘못된 날짜 범위 400 에러

- **MatchRepositoryCustomImplTests**: 복잡한 다중 조건 쿼리 테스트

### 6.3 커버리지 목표

| 컴포넌트 | 커버리지 |
|----------|----------|
| Specification | 90%+ |
| Service | 80%+ |
| Controller | 70%+ |
| Repository | 80%+ |

---

## 7. 구현 순서

1. **DTO 생성**: MatchSearchRequestDTO
2. **Specification 구현**: MatchSpecification
3. **Repository 구현**: MatchRepositoryCustom, MatchRepositoryCustomImpl
4. **Service 구현**: search() 메서드
5. **Controller 구현**: /search 엔드포인트
6. **에러 코드 추가**: MatchErrorCode
7. **테스트 작성**: 단위 테스트, 통합 테스트

---

## 8. 참고

- 기존 Match 엔티티 구조: id, title, homeTeam, awayTeam, venue, createdAt, updatedAt
- MatchSchedule과의 관계: @ManyToOne (MatchSchedule → Match)
- 정렬 가능 필드: createdAt, updatedAt, title
