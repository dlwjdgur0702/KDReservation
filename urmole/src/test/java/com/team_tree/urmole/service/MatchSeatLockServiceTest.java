package com.team_tree.urmole.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.team_tree.urmole.application.service.seat.MatchSeatLockService;
import com.team_tree.urmole.infrastructure.redis.repository.interfaces.ZSetRedisRepository;
import com.team_tree.urmole.infrastructure.websocket.dto.ScheduleSeatMessage;

/**
 * MatchSeatLockService 단위 테스트
 *
 * Redis Repository를 Mock하여 좌석 락 로직을 테스트
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("MatchSeatLockService 단위 테스트")
class MatchSeatLockServiceTest {

    @Mock
    private ZSetRedisRepository seatLockRepository;

    @InjectMocks
    private MatchSeatLockService matchSeatLockService;

    private Long scheduleId;
    private Long sectionId;
    private Long seatId;
    private Long userId;

    @BeforeEach
    void setUp() {
        scheduleId = 100L;
        sectionId = 10L;
        seatId = 1000L;
        userId = 1L;
    }

    @Nested
    @DisplayName("좌석 락 획득 (acquireLock)")
    class AcquireLockTests {

        @Test
        @DisplayName("정상적인 좌석 락 획득")
        void acquireLock_success() {
            // Given
            when(seatLockRepository.cleanupExpiredLocks(scheduleId)).thenReturn(0L);
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(false);
            when(seatLockRepository.lockSeat(eq(scheduleId), eq(sectionId), eq(seatId), eq(userId), anyLong()))
                    .thenReturn(true);

            // When
            boolean result = matchSeatLockService.acquireLock(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isTrue();
            verify(seatLockRepository).cleanupExpiredLocks(scheduleId);
            verify(seatLockRepository).isSeatLocked(scheduleId, sectionId, seatId, userId);
            verify(seatLockRepository).lockSeat(eq(scheduleId), eq(sectionId), eq(seatId), eq(userId), anyLong());
        }

        @Test
        @DisplayName("이미 락이 걸린 좌석 - 락 획득 실패")
        void acquireLock_alreadyLocked_returnsFalse() {
            // Given
            when(seatLockRepository.cleanupExpiredLocks(scheduleId)).thenReturn(0L);
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(true);

            // When
            boolean result = matchSeatLockService.acquireLock(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isFalse();
            verify(seatLockRepository, never()).lockSeat(anyLong(), anyLong(), anyLong(), anyLong(), anyLong());
        }

        @Test
        @DisplayName("ScheduleSeatMessage 객체로 락 획득")
        void acquireLock_withMessageObject_success() {
            // Given
            ScheduleSeatMessage message = ScheduleSeatMessage.builder()
                    .scheduleId(scheduleId)
                    .sectionId(sectionId)
                    .seatId(seatId)
                    .userId(userId)
                    .build();

            when(seatLockRepository.cleanupExpiredLocks(scheduleId)).thenReturn(0L);
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(false);
            when(seatLockRepository.lockSeat(eq(scheduleId), eq(sectionId), eq(seatId), eq(userId), anyLong()))
                    .thenReturn(true);

            // When
            boolean result = matchSeatLockService.acquireLock(message);

            // Then
            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("빈 메시지 객체로 락 획득 시도 - 예외 발생")
        void acquireLock_nullMessage_throwsException() {
            // Given
            ScheduleSeatMessage message = null;

            // When & Then
            assertThatThrownBy(() -> matchSeatLockService.acquireLock(message))
                    .isInstanceOf(com.team_tree.urmole.global.error.exception.RedisRuntimeException.class);
        }

        @Test
        @DisplayName("만료된 락 정리 후 새로운 락 획득")
        void acquireLock_cleanupExpiredLocks() {
            // Given
            when(seatLockRepository.cleanupExpiredLocks(scheduleId)).thenReturn(5L); // 5개 정리
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(false);
            when(seatLockRepository.lockSeat(eq(scheduleId), eq(sectionId), eq(seatId), eq(userId), anyLong()))
                    .thenReturn(true);

            // When
            boolean result = matchSeatLockService.acquireLock(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isTrue();
            verify(seatLockRepository).cleanupExpiredLocks(scheduleId);
        }
    }

    @Nested
    @DisplayName("좌석 락 해제 (releaseLock)")
    class ReleaseLockTests {

        @Test
        @DisplayName("정상적인 좌석 락 해제")
        void releaseLock_success() {
            // Given
            when(seatLockRepository.unlockSeat(scheduleId, sectionId, seatId, userId)).thenReturn(1L);

            // When
            long result = matchSeatLockService.releaseLock(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isEqualTo(1L);
            verify(seatLockRepository).unlockSeat(scheduleId, sectionId, seatId, userId);
        }

        @Test
        @DisplayName("존재하지 않는 락 해제 시도 - 0 반환")
        void releaseLock_noLock_returnsZero() {
            // Given
            when(seatLockRepository.unlockSeat(scheduleId, sectionId, seatId, userId)).thenReturn(0L);

            // When
            long result = matchSeatLockService.releaseLock(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isEqualTo(0L);
        }

        @Test
        @DisplayName("ScheduleSeatMessage 객체로 락 해제")
        void releaseLock_withMessageObject_success() {
            // Given
            ScheduleSeatMessage message = ScheduleSeatMessage.builder()
                    .scheduleId(scheduleId)
                    .sectionId(sectionId)
                    .seatId(seatId)
                    .userId(userId)
                    .build();

            when(seatLockRepository.unlockSeat(scheduleId, sectionId, seatId, userId)).thenReturn(1L);

            // When
            long result = matchSeatLockService.releaseLock(message);

            // Then
            assertThat(result).isEqualTo(1L);
        }
    }

    @Nested
    @DisplayName("좌석 락 연장 (extendLock)")
    class ExtendLockTests {

        @Test
        @DisplayName("정상적인 좌석 락 연장")
        void extendLock_success() {
            // Given
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(true);
            when(seatLockRepository.lockSeat(eq(scheduleId), eq(sectionId), eq(seatId), eq(userId), anyLong()))
                    .thenReturn(true);

            // When
            boolean result = matchSeatLockService.extendLock(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isTrue();
            verify(seatLockRepository).isSeatLocked(scheduleId, sectionId, seatId, userId);
            verify(seatLockRepository).lockSeat(eq(scheduleId), eq(sectionId), eq(seatId), eq(userId), anyLong());
        }

        @Test
        @DisplayName("존재하지 않는 락 연장 시도 - 실패")
        void extendLock_noLock_returnsFalse() {
            // Given
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(false);

            // When
            boolean result = matchSeatLockService.extendLock(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isFalse();
            verify(seatLockRepository, never()).lockSeat(anyLong(), anyLong(), anyLong(), anyLong(), anyLong());
        }
    }

    @Nested
    @DisplayName("좌석 락 상태 확인 (isLocked)")
    class IsLockedTests {

        @Test
        @DisplayName("락이 존재하는 경우")
        void isLocked_true() {
            // Given
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(true);

            // When
            boolean result = matchSeatLockService.isLocked(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("락이 존재하지 않는 경우")
        void isLocked_false() {
            // Given
            when(seatLockRepository.isSeatLocked(scheduleId, sectionId, seatId, userId)).thenReturn(false);

            // When
            boolean result = matchSeatLockService.isLocked(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isFalse();
        }
    }

    @Nested
    @DisplayName("좌석 락 만료 시간 조회 (getLockExpiration)")
    class GetLockExpirationTests {

        @Test
        @DisplayName("락 만료 시간 조회 성공")
        void getLockExpiration_success() {
            // Given
            long expectedExpiration = System.currentTimeMillis() + 1000000;
            when(seatLockRepository.getLockExpiration(scheduleId, sectionId, seatId, userId))
                    .thenReturn(expectedExpiration);

            // When
            Long result = matchSeatLockService.getLockExpiration(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isEqualTo(expectedExpiration);
        }

        @Test
        @DisplayName("락이 존재하지 않아 만료 시간이 null인 경우")
        void getLockExpiration_noLock_returnsNull() {
            // Given
            when(seatLockRepository.getLockExpiration(scheduleId, sectionId, seatId, userId))
                    .thenReturn(null);

            // When
            Long result = matchSeatLockService.getLockExpiration(scheduleId, sectionId, seatId, userId);

            // Then
            assertThat(result).isNull();
        }
    }

    @Nested
    @DisplayName("스케줄별 락 수 조회 (getLockCount)")
    class GetLockCountTests {

        @Test
        @DisplayName("스케줄의 전체 락 수 조회")
        void getLockCount_success() {
            // Given
            long expectedCount = 15L;
            when(seatLockRepository.getLockCount(scheduleId)).thenReturn(expectedCount);

            // When
            long result = matchSeatLockService.getLockCount(scheduleId);

            // Then
            assertThat(result).isEqualTo(expectedCount);
        }

        @Test
        @DisplayName("락이 없는 경우")
        void getLockCount_noLocks_returnsZero() {
            // Given
            when(seatLockRepository.getLockCount(scheduleId)).thenReturn(0L);

            // When
            long result = matchSeatLockService.getLockCount(scheduleId);

            // Then
            assertThat(result).isZero();
        }

        @Test
        @DisplayName("null scheduleId로 조회 시도 - 예외 발생")
        void getLockCount_nullScheduleId_throwsException() {
            // When & Then
            assertThatThrownBy(() -> matchSeatLockService.getLockCount(null))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("Schedule ID cannot be null");
        }
    }

    @Nested
    @DisplayName("만료된 락 정리 (cleanupExpiredLocks)")
    class CleanupExpiredLocksTests {

        @Test
        @DisplayName("만료된 락 정리 성공")
        void cleanupExpiredLocks_success() {
            // Given
            long expectedCleaned = 7L;
            when(seatLockRepository.cleanupExpiredLocks(scheduleId)).thenReturn(expectedCleaned);

            // When
            long result = matchSeatLockService.cleanupExpiredLocks(scheduleId);

            // Then
            assertThat(result).isEqualTo(expectedCleaned);
            verify(seatLockRepository).cleanupExpiredLocks(scheduleId);
        }

        @Test
        @DisplayName("정리할 만료된 락이 없는 경우")
        void cleanupExpiredLocks_noExpiredLocks_returnsZero() {
            // Given
            when(seatLockRepository.cleanupExpiredLocks(scheduleId)).thenReturn(0L);

            // When
            long result = matchSeatLockService.cleanupExpiredLocks(scheduleId);

            // Then
            assertThat(result).isZero();
        }

        @Test
        @DisplayName("null scheduleId로 정리 시도 - 예외 발생")
        void cleanupExpiredLocks_nullScheduleId_throwsException() {
            // When & Then
            assertThatThrownBy(() -> matchSeatLockService.cleanupExpiredLocks(null))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("Schedule ID cannot be null");
        }
    }

    @Nested
    @DisplayName("파라미터 검증")
    class ParameterValidationTests {

        @Test
        @DisplayName("acquireLock - null scheduleId")
        void acquireLock_nullScheduleId_throwsException() {
            assertThatThrownBy(() -> matchSeatLockService.acquireLock(null, sectionId, seatId, userId))
                    .isInstanceOf(IllegalArgumentException.class);
        }

        @Test
        @DisplayName("acquireLock - null seatId")
        void acquireLock_nullSeatId_throwsException() {
            assertThatThrownBy(() -> matchSeatLockService.acquireLock(scheduleId, sectionId, null, userId))
                    .isInstanceOf(IllegalArgumentException.class);
        }

        @Test
        @DisplayName("acquireLock - null userId")
        void acquireLock_nullUserId_throwsException() {
            assertThatThrownBy(() -> matchSeatLockService.acquireLock(scheduleId, sectionId, seatId, null))
                    .isInstanceOf(IllegalArgumentException.class);
        }
    }
}
