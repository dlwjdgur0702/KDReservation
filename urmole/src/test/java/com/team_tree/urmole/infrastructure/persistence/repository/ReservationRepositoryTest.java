package com.team_tree.urmole.infrastructure.persistence.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;

/**
 * Integration tests for ReservationRepository using @DataJpaTest.
 * Tests actual database operations with H2 in-memory database.
 */
@DataJpaTest
@Import(RepositoryTestConfig.class)
@ActiveProfiles("test")
@DisplayName("ReservationRepository 통합 테스트")
class ReservationRepositoryTest {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private TestEntityManager entityManager;

    private UsersEntity testUser;
    private MatchScheduleEntity testSchedule;
    private StadiumEntity testStadium;
    private MatchEntity testMatch;

    @BeforeEach
    void setUp() {
        // Create test data
        testStadium = StadiumEntity.builder()
                .name("Test Stadium")
                .address("Test Address")
                .totalSeats(50000)
                .build();
        entityManager.persist(testStadium);

        testMatch = MatchEntity.builder()
                .stadium(testStadium)
                .build();
        entityManager.persist(testMatch);

        testSchedule = MatchScheduleEntity.builder()
                .match(testMatch)
                .matchDate(LocalDateTime.now().plusDays(1))
                .title("Test Match")
                .build();
        entityManager.persist(testSchedule);

        testUser = UsersEntity.builder()
                .email("test@example.com")
                .name("Test User")
                .build();
        entityManager.persist(testUser);
        entityManager.flush();
    }

    @Test
    @DisplayName("findMyReservationsCursor_withNullCursor_returnsLatestData")
    void findMyReservationsCursor_withNullCursor_returnsLatestData() {
        // Given - Create multiple reservations with different timestamps
        LocalDateTime now = LocalDateTime.now();

        ReservationEntity reservation1 = createReservation(testUser, testSchedule, now.minusHours(3));
        ReservationEntity reservation2 = createReservation(testUser, testSchedule, now.minusHours(2));
        ReservationEntity reservation3 = createReservation(testUser, testSchedule, now.minusHours(1));

        entityManager.persist(reservation1);
        entityManager.persist(reservation2);
        entityManager.persist(reservation3);
        entityManager.flush();
        entityManager.clear();

        // When - Query with null cursor (should get latest data)
        List<ReservationEntity> results = reservationRepository.findMyReservationsCursor(
                testUser.getId(),
                null,  // No status filter
                null,  // No cursor (get latest)
                PageRequest.of(0, 10)
        );

        // Then - Should return reservations ordered by createdAt DESC (latest first)
        assertThat(results).hasSize(3);
        assertThat(results.get(0).getId()).isEqualTo(reservation3.getId()); // Latest
        assertThat(results.get(1).getId()).isEqualTo(reservation2.getId());
        assertThat(results.get(2).getId()).isEqualTo(reservation1.getId()); // Oldest
    }

    @Test
    @DisplayName("findMyReservationsCursor_withCursor_returnsDataBeforeCursor")
    void findMyReservationsCursor_withCursor_returnsDataBeforeCursor() {
        // Given - Create reservations with different timestamps
        LocalDateTime now = LocalDateTime.now();

        ReservationEntity reservation1 = createReservation(testUser, testSchedule, now.minusHours(4));
        ReservationEntity reservation2 = createReservation(testUser, testSchedule, now.minusHours(3));
        ReservationEntity reservation3 = createReservation(testUser, testSchedule, now.minusHours(2));
        ReservationEntity reservation4 = createReservation(testUser, testSchedule, now.minusHours(1));

        entityManager.persist(reservation1);
        entityManager.persist(reservation2);
        entityManager.persist(reservation3);
        entityManager.persist(reservation4);
        entityManager.flush();
        entityManager.clear();

        // When - Query with cursor set to reservation3's createdAt
        LocalDateTime cursor = reservation3.getCreatedAt();
        List<ReservationEntity> results = reservationRepository.findMyReservationsCursor(
                testUser.getId(),
                null,  // No status filter
                cursor, // Get data before this cursor
                PageRequest.of(0, 10)
        );

        // Then - Should only return reservations created before the cursor
        assertThat(results).hasSize(2);
        assertThat(results).extracting(ReservationEntity::getId)
                .containsExactly(reservation2.getId(), reservation1.getId());
        assertThat(results).extracting(ReservationEntity::getId)
                .doesNotContain(reservation3.getId(), reservation4.getId());
    }

    @Test
    @DisplayName("findMyReservationsCursor_withStatuses_filtersByStatuses")
    void findMyReservationsCursor_withStatuses_filtersByStatuses() {
        // Given - Create reservations with different statuses
        LocalDateTime now = LocalDateTime.now();

        ReservationEntity pendingReservation = createReservationWithStatus(
                testUser, testSchedule, now.minusHours(3), ReservationStatus.pending
        );
        ReservationEntity paidReservation = createReservationWithStatus(
                testUser, testSchedule, now.minusHours(2), ReservationStatus.paid
        );
        ReservationEntity cancelledReservation = createReservationWithStatus(
                testUser, testSchedule, now.minusHours(1), ReservationStatus.cancelled
        );

        entityManager.persist(pendingReservation);
        entityManager.persist(paidReservation);
        entityManager.persist(cancelledReservation);
        entityManager.flush();
        entityManager.clear();

        // When - Query filtering for only pending and paid statuses
        List<ReservationEntity> results = reservationRepository.findMyReservationsCursor(
                testUser.getId(),
                List.of(ReservationStatus.pending, ReservationStatus.paid),
                null, // No cursor
                PageRequest.of(0, 10)
        );

        // Then - Should only return pending and paid reservations
        assertThat(results).hasSize(2);
        assertThat(results).extracting(ReservationEntity::getStatus)
                .containsExactlyInAnyOrder(ReservationStatus.paid, ReservationStatus.pending);
        assertThat(results).extracting(ReservationEntity::getStatus)
                .doesNotContain(ReservationStatus.cancelled);
    }

    @Test
    @DisplayName("findMyReservationsCursor_withCursorAndStatuses_filtersCorrectly")
    void findMyReservationsCursor_withCursorAndStatuses_filtersCorrectly() {
        // Given - Create reservations with different statuses and timestamps
        LocalDateTime now = LocalDateTime.now();

        ReservationEntity pending1 = createReservationWithStatus(
                testUser, testSchedule, now.minusHours(4), ReservationStatus.pending
        );
        ReservationEntity paid1 = createReservationWithStatus(
                testUser, testSchedule, now.minusHours(3), ReservationStatus.paid
        );
        ReservationEntity pending2 = createReservationWithStatus(
                testUser, testSchedule, now.minusHours(2), ReservationStatus.pending
        );
        ReservationEntity cancelled = createReservationWithStatus(
                testUser, testSchedule, now.minusHours(1), ReservationStatus.cancelled
        );

        entityManager.persist(pending1);
        entityManager.persist(paid1);
        entityManager.persist(pending2);
        entityManager.persist(cancelled);
        entityManager.flush();
        entityManager.clear();

        // When - Query with both cursor and status filter
        LocalDateTime cursor = pending2.getCreatedAt();
        List<ReservationEntity> results = reservationRepository.findMyReservationsCursor(
                testUser.getId(),
                List.of(ReservationStatus.pending), // Only pending
                cursor, // Before pending2
                PageRequest.of(0, 10)
        );

        // Then - Should only return pending reservations before cursor
        assertThat(results).hasSize(1);
        assertThat(results.get(0).getId()).isEqualTo(pending1.getId());
        assertThat(results.get(0).getStatus()).isEqualTo(ReservationStatus.pending);
    }

    @Test
    @DisplayName("findMyReservationsCursor_withPagination_respectsPageSize")
    void findMyReservationsCursor_withPagination_respectsPageSize() {
        // Given - Create more reservations than page size
        LocalDateTime now = LocalDateTime.now();

        for (int i = 0; i < 5; i++) {
            ReservationEntity reservation = createReservation(
                    testUser, testSchedule, now.minusHours(5 - i)
            );
            entityManager.persist(reservation);
        }
        entityManager.flush();
        entityManager.clear();

        // When - Query with page size of 3
        List<ReservationEntity> results = reservationRepository.findMyReservationsCursor(
                testUser.getId(),
                null,
                null,
                PageRequest.of(0, 3) // Page size 3
        );

        // Then - Should return only 3 results
        assertThat(results).hasSize(3);
    }

    @Test
    @DisplayName("findMyReservationsCursor_withDifferentUser_returnsOnlyUserReservations")
    void findMyReservationsCursor_withDifferentUser_returnsOnlyUserReservations() {
        // Given - Create users and reservations
        UsersEntity anotherUser = UsersEntity.builder()
                .email("another@example.com")
                .name("Another User")
                .build();
        entityManager.persist(anotherUser);

        LocalDateTime now = LocalDateTime.now();

        ReservationEntity userReservation = createReservation(testUser, testSchedule, now.minusHours(2));
        ReservationEntity otherUserReservation = createReservation(anotherUser, testSchedule, now.minusHours(1));

        entityManager.persist(userReservation);
        entityManager.persist(otherUserReservation);
        entityManager.flush();
        entityManager.clear();

        // When - Query for testUser
        List<ReservationEntity> results = reservationRepository.findMyReservationsCursor(
                testUser.getId(),
                null,
                null,
                PageRequest.of(0, 10)
        );

        // Then - Should only return testUser's reservations
        assertThat(results).hasSize(1);
        assertThat(results.get(0).getId()).isEqualTo(userReservation.getId());
        assertThat(results).extracting(ReservationEntity::getId)
                .doesNotContain(otherUserReservation.getId());
    }

    // Helper methods

    private ReservationEntity createReservation(UsersEntity user, MatchScheduleEntity schedule, LocalDateTime createdAt) {
        ReservationEntity reservation = ReservationEntity.builder()
                .user(user)
                .matchScheduleEntity(schedule)
                .status(ReservationStatus.pending)
                .reservation_code("TEST-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 10000))
                .createdAt(createdAt)
                .expiresAt(createdAt.plusHours(1))
                .build();
        reservation.setTotal_amount(50000);
        return reservation;
    }

    private ReservationEntity createReservationWithStatus(UsersEntity user, MatchScheduleEntity schedule,
                                                          LocalDateTime createdAt, ReservationStatus status) {
        ReservationEntity reservation = ReservationEntity.builder()
                .user(user)
                .matchScheduleEntity(schedule)
                .status(status)
                .reservation_code("TEST-" + System.currentTimeMillis() + "-" + (int)(Math.random() * 10000))
                .createdAt(createdAt)
                .expiresAt(createdAt.plusHours(1))
                .build();
        reservation.setTotal_amount(50000);
        return reservation;
    }
}
