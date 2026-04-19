package com.team_tree.urmole.domain.reservation.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.util.ReflectionTestUtils;

import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.PaymentEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ReservationEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.ReservationRepository;
import com.team_tree.urmole.interfaces.dto.response.reservation.MyPageReservationListResponse;

@ExtendWith(MockitoExtension.class)
class ReservationServiceImplTest {

    @Mock
    private ReservationRepository reservationRepository;

    @InjectMocks
    private ReservationServiceImpl reservationService;

    private UsersEntity testUser;
    private ReservationEntity testReservation;
    private LocalDateTime baseDateTime;

    @BeforeEach
    void setUp() {
        baseDateTime = LocalDateTime.of(2024, 1, 1, 12, 0);

        // Setup test user using builder
        testUser = UsersEntity.builder()
            .id(1L)
            .email("test@example.com")
            .name("Test User")
            .build();

        // Setup related entities
        MatchScheduleEntity matchSchedule = MatchScheduleEntity.builder()
            .id(1L)
            .matchDate(baseDateTime.plusDays(7))
            .title("Test Match")
            .build();

        PaymentEntity payment = PaymentEntity.builder()
            .paymentCode("PAY-CODE")
            .payMethod("card")
            .paidAt(baseDateTime)
            .build();

        // Setup test reservation
        testReservation = ReservationEntity.builder()
            .reservation_code("TEST-CODE")
            .total_amount(10000)
            .user(testUser)
            .status(ReservationStatus.paid)
            .createdAt(baseDateTime)
            .matchScheduleEntity(matchSchedule)
            .payment(payment)
            .build();
            
        ReflectionTestUtils.setField(testReservation, "id", 1L);
    }

    @Test
    void findMyReservations_firstPage_returnsLatestData() {
        // Given: cursor=null (첫 페이지), limit=2
        List<ReservationEntity> mockReservations = new ArrayList<>();
        for (int i = 0; i < 2; i++) {
            MatchScheduleEntity match = MatchScheduleEntity.builder()
                .matchDate(baseDateTime.plusDays(7))
                .title("Match " + i)
                .build();

            ReservationEntity reservation = ReservationEntity.builder()
                .id((long) i)
                .user(testUser)
                .status(ReservationStatus.paid)
                .createdAt(baseDateTime.minusHours(i))
                .matchScheduleEntity(match)
                .build();

            mockReservations.add(reservation);
        }

        when(reservationRepository.findMyReservationsCursor(
            eq(1L),
            any(),
            eq(null),
            any(PageRequest.class)
        )).thenReturn(mockReservations);

        // When
        MyPageReservationListResponse response = reservationService.findMyReservations(
            1L,
            List.of(ReservationStatus.paid),
            null,
            2
        );

        // Then
        assertThat(response.getData()).hasSize(2);
        assertThat(response.getHasNext()).isFalse();
        assertThat(response.getNextCursor()).isNull();
    }

    @Test
    void findMyReservations_moreThanLimit_hasNextWithCursor() {
        // Given: limit=2이지만 3개 반환 (hasNext=true)
        List<ReservationEntity> mockReservations = new ArrayList<>();
        for (int i = 0; i < 3; i++) {

            MatchScheduleEntity match = MatchScheduleEntity.builder()
                .matchDate(baseDateTime.plusDays(7))
                .title("Match " + i)
                .build();

            ReservationEntity reservation = ReservationEntity.builder()
                .id((long) i)
                .user(testUser)
                .status(ReservationStatus.paid)
                .createdAt(baseDateTime.minusHours(i))
                .matchScheduleEntity(match)
                .build();

            mockReservations.add(reservation);
        }

        when(reservationRepository.findMyReservationsCursor(
            eq(1L),
            any(),
            eq(null),
            any(PageRequest.class)
        )).thenReturn(mockReservations);

        // When
        MyPageReservationListResponse response = reservationService.findMyReservations(
            1L,
            List.of(ReservationStatus.paid),
            null,
            2
        );

        // Then
        assertThat(response.getData()).hasSize(2); // limit만큼만 반환
        assertThat(response.getHasNext()).isTrue(); // hasNext=true
        assertThat(response.getNextCursor()).isNotNull(); // nextCursor 존재
    }

    @Test
    void findMyReservations_lessThanOrEqualLimit_noNextWithNullCursor() {
        // Given: limit=5이지만 3개만 반환 (hasNext=false)
        List<ReservationEntity> mockReservations = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            MatchScheduleEntity match = MatchScheduleEntity.builder()
                .matchDate(baseDateTime.plusDays(7))
                .title("Match " + i)
                .build();

            ReservationEntity reservation = ReservationEntity.builder()
                .id((long) i)
                .user(testUser)
                .status(ReservationStatus.paid)
                .createdAt(baseDateTime.minusHours(i))
                .matchScheduleEntity(match)
                .build();

            mockReservations.add(reservation);
        }

        when(reservationRepository.findMyReservationsCursor(
            eq(1L),
            any(),
            eq(null),
            any(PageRequest.class)
        )).thenReturn(mockReservations);

        // When
        MyPageReservationListResponse response = reservationService.findMyReservations(
            1L,
            List.of(ReservationStatus.paid),
            null,
            5
        );

        // Then
        assertThat(response.getData()).hasSize(3); // 전체 데이터 반환
        assertThat(response.getHasNext()).isFalse(); // hasNext=false
        assertThat(response.getNextCursor()).isNull(); // nextCursor=null
    }

    @Test
    void findMyReservations_nullLimit_usesDefaultTen() {
        // Given: limit=null (기본값 10 사용)
        List<ReservationEntity> mockReservations = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            MatchScheduleEntity match = MatchScheduleEntity.builder()
                .matchDate(baseDateTime.plusDays(7))
                .title("Match " + i)
                .build();
                
            ReservationEntity reservation = ReservationEntity.builder()
                .id((long) i)
                .user(testUser)
                .status(ReservationStatus.paid)
                .createdAt(baseDateTime.minusHours(i))
                .matchScheduleEntity(match)
                .build();

            mockReservations.add(reservation);
        }

        when(reservationRepository.findMyReservationsCursor(
            eq(1L),
            any(),
            eq(null),
            any(PageRequest.class)
        )).thenReturn(mockReservations);

        // When
        MyPageReservationListResponse response = reservationService.findMyReservations(
            1L,
            List.of(ReservationStatus.paid),
            null,
            null
        );

        // Then
        assertThat(response.getData()).hasSize(10);
        assertThat(response.getHasNext()).isFalse();
        assertThat(response.getNextCursor()).isNull();
    }

    @Test
    void findMyReservations_withCursor_returnsCorrectData() {
        // Given: cursor가 있는 경우
        LocalDateTime cursorDateTime = baseDateTime.minusHours(5);

        List<ReservationEntity> mockReservations = new ArrayList<>();
        for (int i = 0; i < 2; i++) {
            MatchScheduleEntity match = MatchScheduleEntity.builder()
                .matchDate(baseDateTime.plusDays(7))
                .title("Match " + i)
                .build();

            ReservationEntity reservation = ReservationEntity.builder()
                .id((long) i)
                .user(testUser)
                .status(ReservationStatus.paid)
                .createdAt(baseDateTime.minusHours(6 + i))
                .matchScheduleEntity(match)
                .build();

            mockReservations.add(reservation);
        }

        when(reservationRepository.findMyReservationsCursor(
            eq(1L),
            any(),
            eq(cursorDateTime),
            any(PageRequest.class)
        )).thenReturn(mockReservations);

        // When
        MyPageReservationListResponse response = reservationService.findMyReservations(
            1L,
            List.of(ReservationStatus.paid),
            cursorDateTime,
            2
        );

        // Then
        assertThat(response.getData()).hasSize(2);
        assertThat(response.getHasNext()).isFalse();
        assertThat(response.getNextCursor()).isNull();
    }

    @Test
    void findMyReservations_emptyResult_returnsEmptyResponse() {
        // Given: 빈 결과
        when(reservationRepository.findMyReservationsCursor(
            eq(1L),
            any(),
            eq(null),
            any(PageRequest.class)
        )).thenReturn(new ArrayList<>());

        // When
        MyPageReservationListResponse response = reservationService.findMyReservations(
            1L,
            List.of(ReservationStatus.paid),
            null,
            10
        );

        // Then
        assertThat(response.getData()).isEmpty();
        assertThat(response.getHasNext()).isFalse();
        assertThat(response.getNextCursor()).isNull();
    }

    @Test
    void findMyReservations_nextCursorFormat_isISO8601() {
        // Given: hasNext=true인 경우 nextCursor 형식 확인 (limit=1, 2개 반환)
        List<ReservationEntity> mockReservations = new ArrayList<>();

        MatchScheduleEntity firstMatch = MatchScheduleEntity.builder()
            .matchDate(baseDateTime.plusDays(7))
            .title("First Match")
            .build();

        // First item
        ReservationEntity firstReservation = ReservationEntity.builder()
            .id(1L)
            .user(testUser)
            .status(ReservationStatus.paid)
            .createdAt(baseDateTime.minusHours(1))
            .matchScheduleEntity(firstMatch)
            .build();

        mockReservations.add(firstReservation);

        MatchScheduleEntity lastMatch = MatchScheduleEntity.builder()
            .matchDate(baseDateTime.plusDays(7))
            .title("Last Match")
            .build();

        // Second item (for hasNext)
        ReservationEntity lastReservation = ReservationEntity.builder()
            .id(2L)
            .user(testUser)
            .status(ReservationStatus.paid)
            .createdAt(baseDateTime.minusHours(2))
            .matchScheduleEntity(lastMatch)
            .build();

        mockReservations.add(lastReservation);

        when(reservationRepository.findMyReservationsCursor(
            eq(1L),
            any(),
            eq(null),
            any(PageRequest.class)
        )).thenReturn(mockReservations);

        // When
        MyPageReservationListResponse response = reservationService.findMyReservations(
            1L,
            List.of(ReservationStatus.paid),
            null,
            1
        );

        // Then
        assertThat(response.getHasNext()).isTrue();
        assertThat(response.getNextCursor()).isNotNull();
        // ISO-8601 형식 확인 (T 문자 포함)
        assertThat(response.getNextCursor()).contains("T");
        // 중요: nextCursor는 마지막으로 반환된 항목의 createdAt이어야 함
        // (entities의 마지막 항목이 아니라 resultEntities의 마지막 항목)
        String expectedCursor = firstReservation.getCreatedAt().format(java.time.format.DateTimeFormatter.ISO_DATE_TIME);
        assertThat(response.getNextCursor()).isEqualTo(expectedCursor);
    }
}