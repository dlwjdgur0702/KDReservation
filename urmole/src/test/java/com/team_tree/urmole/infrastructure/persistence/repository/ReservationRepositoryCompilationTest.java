package com.team_tree.urmole.infrastructure.persistence.repository;

import java.lang.reflect.Method;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Compilation test to verify the Repository method signature is correct.
 * This test verifies the method exists without requiring Spring context.
 */
@DisplayName("ReservationRepository 커서 기반 조회 메서드 시그니처 검증")
class ReservationRepositoryCompilationTest {

    @Test
    @DisplayName("findMyReservationsCursor 메서드가 존재하고 올바른 시그니처를 가진다")
    void findMyReservationsCursor_methodExistsWithCorrectSignature() throws NoSuchMethodException {
        // Given & When - ReservationRepository 인터페이스에서 메서드 조회
        Method method = ReservationRepository.class.getMethod(
            "findMyReservationsCursor",
            Long.class,
            List.class,
            LocalDateTime.class,
            org.springframework.data.domain.Pageable.class
        );

        // Then - 메서드 존재 및 반환 타입 검증
        assertThat(method).isNotNull();
        assertThat(method.getReturnType()).isEqualTo(List.class);
        assertThat(method.getGenericReturnType().getTypeName())
            .contains("ReservationEntity");
    }

    @Test
    @DisplayName("findMyReservationsCursor 메서드에 @EntityGraph 애노테이션이 있다")
    void findMyReservationsCursor_hasEntityGraphAnnotation() throws NoSuchMethodException {
        // Given & When
        Method method = ReservationRepository.class.getMethod(
            "findMyReservationsCursor",
            Long.class,
            List.class,
            LocalDateTime.class,
            org.springframework.data.domain.Pageable.class
        );

        // Then
        assertThat(method.isAnnotationPresent(
            org.springframework.data.jpa.repository.EntityGraph.class
        )).isTrue();
    }

    @Test
    @DisplayName("findMyReservationsCursor 메서드에 @Query 애노테이션이 있다")
    void findMyReservationsCursor_hasQueryAnnotation() throws NoSuchMethodException {
        // Given & When
        Method method = ReservationRepository.class.getMethod(
            "findMyReservationsCursor",
            Long.class,
            List.class,
            LocalDateTime.class,
            org.springframework.data.domain.Pageable.class
        );

        // Then
        assertThat(method.isAnnotationPresent(
            org.springframework.data.jpa.repository.Query.class
        )).isTrue();

        org.springframework.data.jpa.repository.Query queryAnnotation =
            method.getAnnotation(org.springframework.data.jpa.repository.Query.class);

        assertThat(queryAnnotation.value()).isNotEmpty();
        assertThat(queryAnnotation.value()).contains("SELECT r FROM ReservationEntity r");
        assertThat(queryAnnotation.value()).contains(":userId");
        assertThat(queryAnnotation.value()).contains(":statuses");
        assertThat(queryAnnotation.value()).contains(":cursor");
    }

    @Test
    @DisplayName("JPQL 쿼리에 커서 조건이 포함되어 있다")
    void queryAnnotation_containsCursorCondition() throws NoSuchMethodException {
        // Given & When
        Method method = ReservationRepository.class.getMethod(
            "findMyReservationsCursor",
            Long.class,
            List.class,
            LocalDateTime.class,
            org.springframework.data.domain.Pageable.class
        );

        org.springframework.data.jpa.repository.Query queryAnnotation =
            method.getAnnotation(org.springframework.data.jpa.repository.Query.class);

        String query = queryAnnotation.value();

        // Then - 커서 기반 페이징 조건 확인
        assertThat(query).contains(":cursor IS NULL OR r.createdAt < :cursor");
        assertThat(query).contains("ORDER BY r.createdAt DESC");
    }

    @Test
    @DisplayName("JPQL 쿼리에 상태 필터 조건이 포함되어 있다")
    void queryAnnotation_containsStatusFilterCondition() throws NoSuchMethodException {
        // Given & When
        Method method = ReservationRepository.class.getMethod(
            "findMyReservationsCursor",
            Long.class,
            List.class,
            LocalDateTime.class,
            org.springframework.data.domain.Pageable.class
        );

        org.springframework.data.jpa.repository.Query queryAnnotation =
            method.getAnnotation(org.springframework.data.jpa.repository.Query.class);

        String query = queryAnnotation.value();

        // Then - 상태 필터 조건 확인 (null safety)
        assertThat(query).contains(":statuses IS NULL OR r.status IN :statuses");
    }

    @Test
    @DisplayName("JPQL 쿼리에 사용자 ID 조건이 포함되어 있다")
    void queryAnnotation_containsUserIdCondition() throws NoSuchMethodException {
        // Given & When
        Method method = ReservationRepository.class.getMethod(
            "findMyReservationsCursor",
            Long.class,
            List.class,
            LocalDateTime.class,
            org.springframework.data.domain.Pageable.class
        );

        org.springframework.data.jpa.repository.Query queryAnnotation =
            method.getAnnotation(org.springframework.data.jpa.repository.Query.class);

        String query = queryAnnotation.value();

        // Then - 사용자 ID 조건 확인
        assertThat(query).contains("r.user.id = :userId");
    }

    @Test
    @DisplayName("@EntityGraph에 올바른 attributePaths가 설정되어 있다")
    void entityGraphAnnotation_hasCorrectAttributePaths() throws NoSuchMethodException {
        // Given & When
        Method method = ReservationRepository.class.getMethod(
            "findMyReservationsCursor",
            Long.class,
            List.class,
            LocalDateTime.class,
            org.springframework.data.domain.Pageable.class
        );

        org.springframework.data.jpa.repository.EntityGraph entityGraph =
            method.getAnnotation(org.springframework.data.jpa.repository.EntityGraph.class);

        String[] attributePaths = entityGraph.attributePaths();

        // Then - 필수 연관 엔티티가 모두 포함되어 있는지 확인
        assertThat(attributePaths).isNotEmpty();
        assertThat(attributePaths).contains(
            "scheduleSeats",
            "user",
            "payment",
            "matchScheduleEntity"
        );
    }
}
