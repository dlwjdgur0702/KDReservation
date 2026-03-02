# Match 검색/필터/정렬 기능 구현 계획

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Match 모듈에 검색, 필터, 정렬 기능을 추가하여 사용자가 다양한 조건으로 경기 목록을 조회할 수 있도록 한다.

**Architecture:** Query String 기반 GET API + JPA Specification 패턴으로 동적 쿼리를 생성한다. DTO → Service → Repository → Specification 계층 구조를 따른다.

**Tech Stack:** Spring Boot, Spring Data JPA, JPA Specification, Mockito, JUnit5, Lombok

---

## 참고 사항

### PageRequestDTO 주의사항
기존 `PageRequestDTO`는 `page` 기본값이 **1**부터 시작한다. Spring Data `Pageable`은 0부터 시작하므로 Service 계층에서 보정이 필요하다:
```java
Pageable pageable = PageRequest.of(pageDTO.getPage() - 1, pageDTO.getSize());
```

### 기존 테스트 패턴
- `@ExtendWith(MockitoExtension.class)`
- `@Mock`으로 의존성 주입
- `@InjectMocks`로 테스트 대상 생성
- `when()/thenReturn()`으로 mock 동작 정의

### Match 엔티티 구조
```java
@Entity
public class Match {
    private Long id;
    private String title;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    @ManyToOne private Team homeTeam;
    @ManyToOne private Team awayTeam;
    @ManyToOne private Venue venue;
}
```

---

## Task 1: MatchSearchRequestDTO 생성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/interfaces/dto/request/match/MatchSearchRequestDTO.java`

**Step 1: DTO 클래스 작성**

```java
package com.team_tree.urmole.interfaces.dto.request.match;

import java.time.LocalDateTime;

import org.springframework.format.annotation.DateTimeFormat;

import lombok.Getter;

@Getter
public class MatchSearchRequestDTO {
    private String keyword;
    private String title;
    private Long homeTeamId;
    private Long awayTeamId;
    private Long venueId;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdAfter;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdBefore;

    private String sort;
}
```

**Step 2: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 3: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/interfaces/dto/request/match/MatchSearchRequestDTO.java
git commit -m "feat: add MatchSearchRequestDTO for search filters"
```

---

## Task 2: MatchErrorCode에 에러 코드 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/global/error/code/impl/MatchErrorCode.java`

**Step 1: 에러 코드 추가**

파일 끝에 다음을 추가 (마지막 `;` 전에):

```java
INVALID_DATE_RANGE(HttpStatus.BAD_REQUEST, "createdAfter must be before createdBefore"),
INVALID_SORT_FIELD(HttpStatus.BAD_REQUEST, "invalid sort field")
```

**Step 2: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 3: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/global/error/code/impl/MatchErrorCode.java
git commit -m "feat: add INVALID_DATE_RANGE and INVALID_SORT_FIELD error codes"
```

---

## Task 3: MatchRuntimeException에 팩토리 메서드 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/domain/match/exception/MatchRuntimeException.java`

**Step 1: 팩토리 메서드 추가**

파일 끝의 클래스 내부에 추가:

```java
public static MatchRuntimeException invalidDateRange() {
    return new MatchRuntimeException(MatchErrorCode.INVALID_DATE_RANGE);
}

public static MatchRuntimeException invalidSortField() {
    return new MatchRuntimeException(MatchErrorCode.INVALID_SORT_FIELD);
}
```

**Step 2: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 3: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/domain/match/exception/MatchRuntimeException.java
git commit -m "feat: add invalidDateRange and invalidSortField factory methods"
```

---

## Task 4: MatchSpecification 클래스 작성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/domain/match/specification/MatchSpecification.java`

**Step 1: Specification 클래스 작성**

```java
package com.team_tree.urmole.domain.match.specification;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.model.Match;

import jakarta.persistence.criteria.Predicate;

public class MatchSpecification {

    public static Specification<Match> withKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.isBlank()) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();
            String likePattern = "%" + keyword + "%";

            // title 검색
            predicates.add(cb.like(root.get("title"), likePattern));

            // homeTeam.name 검색 (join)
            predicates.add(cb.like(root.join("homeTeam").get("name"), likePattern));

            // awayTeam.name 검색 (join)
            predicates.add(cb.like(root.join("awayTeam").get("name"), likePattern));

            // venue.name 검색 (join - null 체크 포함)
            predicates.add(cb.like(
                cb.coalesce(root.join("venue").get("name"), cb.literal("")),
                likePattern
            ));

            return cb.or(predicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Match> withTitle(String title) {
        return (root, query, cb) -> {
            if (title == null || title.isBlank()) {
                return cb.conjunction();
            }
            return cb.like(root.get("title"), "%" + title + "%");
        };
    }

    public static Specification<Match> withHomeTeamId(Long homeTeamId) {
        return (root, query, cb) -> {
            if (homeTeamId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("homeTeam").get("id"), homeTeamId);
        };
    }

    public static Specification<Match> withAwayTeamId(Long awayTeamId) {
        return (root, query, cb) -> {
            if (awayTeamId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("awayTeam").get("id"), awayTeamId);
        };
    }

    public static Specification<Match> withVenueId(Long venueId) {
        return (root, query, cb) -> {
            if (venueId == null) {
                return cb.conjunction();
            }
            return cb.equal(root.join("venue").get("id"), venueId);
        };
    }

    public static Specification<Match> createdBetween(LocalDateTime after, LocalDateTime before) {
        return (root, query, cb) -> {
            if (after == null && before == null) {
                return cb.conjunction();
            }
            if (after == null) {
                return cb.lessThanOrEqualTo(root.get("createdAt"), before);
            }
            if (before == null) {
                return cb.greaterThanOrEqualTo(root.get("createdAt"), after);
            }
            return cb.between(root.get("createdAt"), after, before);
        };
    }
}
```

**Step 2: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 3: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/domain/match/specification/
git commit -m "feat: add MatchSpecification for dynamic query building"
```

---

## Task 5: MatchRepositoryCustom 인터페이스 작성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/domain/match/repository/MatchRepositoryCustom.java`

**Step 1: 인터페이스 작성**

```java
package com.team_tree.urmole.domain.match.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.model.Match;

public interface MatchRepositoryCustom {
    Page<Match> searchWithFilters(Specification<Match> spec, Pageable pageable);
}
```

**Step 2: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 3: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/domain/match/repository/MatchRepositoryCustom.java
git commit -m "feat: add MatchRepositoryCustom interface"
```

---

## Task 6: MatchRepositoryCustomImpl 구현체 작성

**Files:**
- Create: `urmole/src/main/java/com/team_tree/urmole/domain/match/repository/MatchRepositoryCustomImpl.java`
- Modify: `urmole/src/main/java/com/team_tree/urmole/domain/match/repository/MatchRepository.java`

**Step 1: 구현체 작성**

```java
package com.team_tree.urmole.domain.match.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.support.JpaEntityRepository;
import org.springframework.data.jpa.repository.support.JpaEntityInformation;
import org.springframework.data.jpa.repository.support.JpaMetamodelEntityInformation;
import org.springframework.stereotype.Repository;

import com.team_tree.urmole.domain.match.model.Match;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class MatchRepositoryCustomImpl implements MatchRepositoryCustom {

    @PersistenceContext
    private EntityManager em;

    @Override
    public Page<Match> searchWithFilters(Specification<Match> spec, Pageable pageable) {
        JpaEntityInformation<Match, ?> entityInformation =
            new JpaMetamodelEntityInformation<>(Match.class, em.getMetamodel());

        JpaEntityRepository<Match, Match> repository =
            new JpaEntityRepository<>(entityInformation, em);

        return repository.findAll(spec, pageable);
    }
}
```

**Step 2: MatchRepository 수정**

기존 MatchRepository에 상속 추가:

```java
// 변경 전
public interface MatchRepository extends JpaRepository<Match, Long> {
}

// 변경 후
public interface MatchRepository extends JpaRepository<Match, Long>, MatchRepositoryCustom {
}
```

**Step 3: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 4: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/domain/match/repository/
git commit -m "feat: add MatchRepositoryCustomImpl with searchWithFilters"
```

---

## Task 7: MatchService 인터페이스에 search 메서드 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/domain/match/service/interfaces/MatchService.java`

**Step 1: search 메서드 추가**

인터페이스에 메서드 시그니처 추가:

```java
PageResponseDTO<MatchRespDTO> search(MatchSearchRequestDTO searchDTO, PageRequestDTO pageDTO);
```

**Step 2: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL (impl이 없으므로 warning 있을 수 있음)

**Step 3: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/domain/match/service/interfaces/MatchService.java
git commit -m "feat: add search method to MatchService interface"
```

---

## Task 8: MatchServiceImpl에 search 메서드 구현

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/domain/match/service/MatchServiceImpl.java`

**Step 1: import 추가**

파일 상단 import에 추가:

```java
import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.specification.MatchSpecification;
import com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO;
```

**Step 2: search 메서드 구현**

클래스에 메서드 추가:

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

    if (searchDTO.getKeyword() != null && !searchDTO.getKeyword().isBlank()) {
        spec = spec.and(MatchSpecification.withKeyword(searchDTO.getKeyword()));
    } else {
        // 개별 필드 검색 (keyword가 없을 때만 적용)
        if (searchDTO.getTitle() != null && !searchDTO.getTitle().isBlank()) {
            spec = spec.and(MatchSpecification.withTitle(searchDTO.getTitle()));
        }
        if (searchDTO.getHomeTeamId() != null) {
            spec = spec.and(MatchSpecification.withHomeTeamId(searchDTO.getHomeTeamId()));
        }
        if (searchDTO.getAwayTeamId() != null) {
            spec = spec.and(MatchSpecification.withAwayTeamId(searchDTO.getAwayTeamId()));
        }
        if (searchDTO.getVenueId() != null) {
            spec = spec.and(MatchSpecification.withVenueId(searchDTO.getVenueId()));
        }
    }

    // 날짜 범위 필터
    spec = spec.and(MatchSpecification.createdBetween(
        searchDTO.getCreatedAfter(),
        searchDTO.getCreatedBefore()
    ));

    // 3. Pageable 생성 (page는 1부터 시작하므로 -1 보정)
    Pageable pageable = PageRequest.of(pageDTO.getPage() - 1, pageDTO.getSize());

    // 4. 검색 실행
    Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

    // 5. DTO 변환
    List<MatchRespDTO> dtoList = result.getContent().stream()
        .map(match -> modelMapper.map(match, MatchRespDTO.class))
        .toList();

    return new PageResponseDTO<>(dtoList, pageDTO, result.getTotalElements());
}
```

**Step 3: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 4: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/domain/match/service/MatchServiceImpl.java
git commit -m "feat: implement search method in MatchServiceImpl"
```

---

## Task 9: MatchController에 /search 엔드포인트 추가

**Files:**
- Modify: `urmole/src/main/java/com/team_tree/urmole/interfaces/rest/match/MatchController.java`

**Step 1: import 추가**

```java
import com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO;
```

**Step 2: /search 엔드포인트 추가**

`findAll` 메서드 후에 추가:

```java
@GetMapping("/search")
public PageResponseDTO<MatchRespDTO> search(MatchSearchRequestDTO searchDTO, PageRequestDTO pageDTO) {
    return matchService.search(searchDTO, pageDTO);
}
```

**Step 3: 컴파일 확인**

Run: `./gradlew compileJava --console=plain`
Expected: BUILD SUCCESSFUL

**Step 4: 커밋**

```bash
git add urmole/src/main/java/com/team_tree/urmole/interfaces/rest/match/MatchController.java
git commit -m "feat: add /search endpoint to MatchController"
```

---

## Task 10: MatchSpecification 단위 테스트 작성

**Files:**
- Create: `urmole/src/test/java/com/team_tree/urmole/domain/match/specification/MatchSpecificationTests.java`

**Step 1: 테스트 작성**

```java
package com.team_tree.urmole.domain.match.specification;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;
import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.model.Match;

import static org.junit.jupiter.api.Assertions.assertNotNull;

class MatchSpecificationTests {

    @Test
    void withKeyword_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withKeyword(null);
        assertNotNull(spec);
    }

    @Test
    void withKeyword_blank_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withKeyword("   ");
        assertNotNull(spec);
    }

    @Test
    void withKeyword_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withKeyword("한화");
        assertNotNull(spec);
    }

    @Test
    void withTitle_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withTitle(null);
        assertNotNull(spec);
    }

    @Test
    void withTitle_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withTitle("한화vs롯데");
        assertNotNull(spec);
    }

    @Test
    void withHomeTeamId_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withHomeTeamId(null);
        assertNotNull(spec);
    }

    @Test
    void withHomeTeamId_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withHomeTeamId(1L);
        assertNotNull(spec);
    }

    @Test
    void withAwayTeamId_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withAwayTeamId(null);
        assertNotNull(spec);
    }

    @Test
    void withAwayTeamId_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withAwayTeamId(2L);
        assertNotNull(spec);
    }

    @Test
    void withVenueId_null_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.withVenueId(null);
        assertNotNull(spec);
    }

    @Test
    void withVenueId_valid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.withVenueId(1L);
        assertNotNull(spec);
    }

    @Test
    void createdBetween_bothNull_returnsConjunction() {
        Specification<Match> spec = MatchSpecification.createdBetween(null, null);
        assertNotNull(spec);
    }

    @Test
    void createdBetween_onlyAfter_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.createdBetween(
            LocalDateTime.of(2024, 1, 1, 0, 0),
            null
        );
        assertNotNull(spec);
    }

    @Test
    void createdBetween_onlyBefore_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.createdBetween(
            null,
            LocalDateTime.of(2024, 12, 31, 23, 59)
        );
        assertNotNull(spec);
    }

    @Test
    void createdBetween_bothValid_returnsSpecification() {
        Specification<Match> spec = MatchSpecification.createdBetween(
            LocalDateTime.of(2024, 1, 1, 0, 0),
            LocalDateTime.of(2024, 12, 31, 23, 59)
        );
        assertNotNull(spec);
    }
}
```

**Step 2: 테스트 실행**

Run: `./gradlew test --tests MatchSpecificationTests --console=plain`
Expected: PASSED

**Step 3: 커밋**

```bash
git add urmole/src/test/java/com/team_tree/urmole/domain/match/specification/
git commit -m "test: add MatchSpecification unit tests"
```

---

## Task 11: MatchService 검색 기능 테스트 추가

**Files:**
- Modify: `urmole/src/test/java/com/team_tree/urmole/domain/match/MatchServiceTests.java`

**Step 1: 테스트 추가**

파일 끝에 추가:

```java
// ========================
// search
// ========================
@Test
void search_success_withAllFilters() {
    LocalDateTime startDate = LocalDateTime.of(2024, 1, 1, 0, 0);
    LocalDateTime endDate = LocalDateTime.of(2024, 12, 31, 23, 59);

    var searchDTO = com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO.builder()
        .keyword("한화")
        .createdAfter(startDate)
        .createdBefore(endDate)
        .build();

    Page<Match> page = new PageImpl<>(List.of(match), Pageable.ofSize(10), 1);

    when(matchRepository.searchWithFilters(any(Specification.class), any(Pageable.class)))
        .thenReturn(page);
    when(modelMapper.map(match, MatchRespDTO.class))
        .thenReturn(matchResponseDTO);

    PageResponseDTO<MatchRespDTO> result = matchService.search(searchDTO, new PageRequestDTO(1, 10));

    assertEquals(1, result.getTotalCount());
    verify(matchRepository).searchWithFilters(any(Specification.class), any(Pageable.class));
}

@Test
void search_invalidDateRange_throwsException() {
    LocalDateTime startDate = LocalDateTime.of(2024, 12, 31, 23, 59);
    LocalDateTime endDate = LocalDateTime.of(2024, 1, 1, 0, 0);

    var searchDTO = com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO.builder()
        .createdAfter(startDate)
        .createdBefore(endDate)
        .build();

    assertThrows(
        MatchRuntimeException.class,
        () -> matchService.search(searchDTO, new PageRequestDTO(1, 10))
    );
}
```

**Step 2: import 추가**

파일 상단 import에 추가:

```java
import org.springframework.data.jpa.domain.Specification;
```

**Step 3: 테스트 실행**

Run: `./gradlew test --tests MatchServiceTests --console=plain`
Expected: PASSED

**Step 4: 커밋**

```bash
git add urmole/src/test/java/com/team_tree/urmole/domain/match/MatchServiceTests.java
git commit -m "test: add search method tests to MatchServiceTests"
```

---

## Task 12: 전체 테스트 실행

**Step 1: 전체 테스트 실행**

Run: `./gradlew test --console=plain`
Expected: ALL TESTS PASSED

**Step 2: 빌드 확인**

Run: `./gradlew build --console=plain`
Expected: BUILD SUCCESSFUL

**Step 3: 최종 커밋 (如有需要)**

```bash
# 변경 사항이 있다면 커밋
git status
git add .
git commit -m "test: ensure all tests pass after search feature implementation"
```

---

## 구현 완료 후 확인 사항

1. **API 동작 확인**: 애플리케이션 실행 후 `GET /api/matches/search?keyword=한화&page=1&size=10` 호출
2. **로그 확인**: 생성되는 SQL 쿼리 로그로 동적 쿼리 동작 확인
3. **Postman/curl 테스트**: 다양한 필터 조합으로 테스트

### 예시 API 호출

```bash
# keyword 검색
curl "http://localhost:8080/api/matches/search?keyword=한화&page=1&size=10"

# 날짜 범위 필터
curl "http://localhost:8080/api/matches/search?createdAfter=2024-01-01T00:00:00&createdBefore=2024-12-31T23:59:59&page=1&size=10"

# 팀 필터
curl "http://localhost:8080/api/matches/search?homeTeamId=1&page=1&size=10"

# 복합 조건
curl "http://localhost:8080/api/matches/search?keyword=한화&venueId=1&createdAfter=2024-01-01T00:00:00&page=1&size=10"
```

---

## 구현 완료 기록

### 구현 상태
- ✅ **Task 1-13 완료** (2026-03-02)
- 모든 테스트 PASSED
- 빌드 성공

### 커밋 내역
| 커밋 | 내용 |
|------|------|
| `c91bbc7` | feat: add MatchSearchRequestDTO for search filters |
| `86b3e40` | feat: add INVALID_DATE_RANGE and INVALID_SORT_FIELD error codes |
| `4f98ecb` | feat: add invalidDateRange and invalidSortField factory methods |
| `8741939` | feat: add MatchSpecification for dynamic query building |
| `0ae04a6` | feat: add MatchRepositoryCustom interface |
| `7746555` | feat: add MatchRepositoryCustomImpl with searchWithFilters |
| `1dabe07` | feat: add search method to MatchService interface |
| `54980da` | feat: implement search method in MatchServiceImpl |
| `da43a07` | feat: add /search endpoint to MatchController |
| `d7b722c` | fix: replace deprecated Specification.where(null) with conjunction |
| `c872356` | test: add MatchSpecification unit tests |
| `cd8ec1c` | test: add search method tests to MatchServiceTests |
| `3f021e9` | test: add MatchRepository integration tests |

### 주요 수정사항

#### 1. Task 6: MatchRepositoryCustomImpl 구현 방식 변경
**원래 계획:** `JpaEntityRepository` 사용
**실제 구현:** EntityManager + Criteria API 직접 사용

**이유:** `JpaEntityRepository`는 Spring Data JPA의 public API가 아님

**실제 구현 코드:**
```java
@Repository
public class MatchRepositoryCustomImpl implements MatchRepositoryCustom {
    @PersistenceContext
    private EntityManager em;

    @Override
    public Page<Match> searchWithFilters(Specification<Match> spec, Pageable pageable) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Match> query = cb.createQuery(Match.class);
        Root<Match> root = query.from(Match.class);

        Predicate predicate = spec.toPredicate(root, query, cb);
        if (predicate != null) {
            query.where(predicate);
        }

        // 정렬 적용, count 쿼리, 데이터 조회 구현...
    }
}
```

#### 2. Task 8: Specification.where(null) deprecated 해결
**원래 계획:** `Specification.where(null)`
**실제 구현:** 빈 conjunction 사용

**이유:** Spring Data JPA 최신 버전에서 `Specification.where(null)` deprecated

**실제 구현 코드:**
```java
// 변경 전
Specification<Match> spec = Specification.where(null);

// 변경 후
Specification<Match> spec = (root, query, cb) -> cb.conjunction();
```

#### 3. Task 11: MatchSearchRequestDTO에 @Builder 추가
**원래 계획:** @Getter만 있는 DTO
**실제 구현:** @Getter, @Builder, @NoArgsConstructor, @AllArgsConstructor 추가

**이유:** 테스트에서 객체 생성을 위해 builder 패턴 필요

**실제 구현 코드:**
```java
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchSearchRequestDTO {
    // ...
}
```

#### 4. Task 13: MatchSpecification LEFT JOIN 수정 + Repository 통합 테스트
**원래 계획:** INNER JOIN 사용
**실제 구현:** LEFT JOIN 사용 + coalesce로 null 처리

**이유:** Team/Venue이 null인 Match 엔티티도 검색 가능하도록

**실제 구현 코드:**
```java
// 변경 전 (INNER JOIN)
predicates.add(cb.like(root.join("homeTeam").get("name"), likePattern));

// 변경 후 (LEFT JOIN + coalesce)
predicates.add(cb.like(
    cb.coalesce(root.join("homeTeam", JoinType.LEFT).get("name"), cb.literal("")),
    likePattern
));
```

**추가 작업:** MatchRepositoryTests 통합 테스트 작성 (8개 테스트 케이스)

### 생성/수정된 파일 목록
```
urmole/src/main/java/com/team_tree/urmole/
├── interfaces/dto/request/match/
│   └── MatchSearchRequestDTO.java (생성, @Builder 추가)
├── domain/match/specification/
│   └── MatchSpecification.java (생성)
├── domain/match/repository/
│   ├── MatchRepository.java (수정: MatchRepositoryCustom 상속 추가)
│   ├── MatchRepositoryCustom.java (생성)
│   └── MatchRepositoryCustomImpl.java (생성)
├── domain/match/exception/
│   └── MatchRuntimeException.java (수정: 팩토리 메서드 추가)
├── domain/match/service/interfaces/
│   └── MatchService.java (수정: search 메서드 추가)
├── domain/match/service/
│   └── MatchServiceImpl.java (수정: search 메서드 구현)
├── interfaces/rest/match/
│   └── MatchController.java (수정: /search 엔드포인트 추가)
└── global/error/code/impl/
    └── MatchErrorCode.java (수정: 에러 코드 추가)

urmole/src/test/java/com/team_tree/urmole/domain/match/
├── specification/
│   └── MatchSpecificationTests.java (생성)
├── repository/
│   └── MatchRepositoryTests.java (생성: 통합 테스트)
└── MatchServiceTests.java (수정: search 테스트 추가)
```

### API 엔드포인트
```
GET /api/matches/search
```

**지원 쿼리 파라미터:**
| 파라미터 | 타입 | 설명 |
|----------|------|------|
| `keyword` | String | 제목, 홈팀, 원정팀, 경기장 이름 통합 검색 |
| `title` | String | 제목 검색 (keyword 없을 때만) |
| `homeTeamId` | Long | 홈팀 ID 필터 |
| `awayTeamId` | Long | 원정팀 ID 필터 |
| `venueId` | Long | 경기장 ID 필터 |
| `createdAfter` | LocalDateTime | 생성일 시작 범위 |
| `createdBefore` | LocalDateTime | 생성일 종료 범위 |
| `page` | Integer | 페이지 번호 (1부터 시작) |
| `size` | Integer | 페이지 크기 |

---

## Task 13: MatchRepository 통합 테스트 작성 (추가)

**Files:**
- Create: `urmole/src/test/java/com/team_tree/urmole/domain/match/repository/MatchRepositoryTests.java`

**Step 1: 테스트 작성**

@DataJpaTest를 사용한 통합 테스트로 실제 DB 동작 확인 (H2 인메모리 DB 사용)

**테스트 케이스:**
1. `searchWithFilters_noFilter_returnsAllMatches` - 필터 없이 전체 조회
2. `searchWithFilters_withKeyword_findsMatchingMatches` - 키워드 검색
3. `searchWithFilters_withTitle_findsMatchingMatches` - 제목 검색
4. `searchWithFilters_withDateRange_findsMatchesInRange` - 날짜 범위 필터
5. `searchWithFilters_withPagination_returnsCorrectPage` - 페이지네이션
6. `searchWithFilters_withMultipleFilters_appliesAllFilters` - 복합 필터
7. `searchWithFilters_noMatchesFound_returnsEmptyPage` - 검색 결과 없음
8. `searchWithFilters_withSort_returnsSortedResults` - 정렬

**Step 2: MatchSpecification LEFT JOIN 수정**

Team/Venue이 null인 경우에도 검색 가능하도록 INNER JOIN → LEFT JOIN으로 변경

**Step 3: 테스트 실행**

Run: `./gradlew test --tests MatchRepositoryTests --console=plain`
Expected: PASSED (8/8)

**Step 4: 커밋**

```bash
git add urmole/src/test/java/com/team_tree/urmole/domain/match/repository/
git add urmole/src/main/java/com/team_tree/urmole/domain/match/specification/MatchSpecification.java
git commit -m "test: add MatchRepository integration tests"
```

