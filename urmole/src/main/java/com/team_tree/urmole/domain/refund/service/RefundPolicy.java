package com.team_tree.urmole.domain.refund.service;

import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class RefundPolicy {

    // 취소 수수료율 상수
    public static final double SAME_DAY_FEE_RATE = 0.0;           // 예매 당일 0%
    public static final double NEXT_DAY_TO_PRE_DAY_FEE_RATE = 0.1; // 익일~전일 10%
    public static final double GAME_DAY_FEE_RATE = 0.9;           // 경기 당일 90% (또는 취소 불가)

    // 취소 마감 시간 (경기 시작 2시간 전)
    public static final int CANCELLATION_DEADLINE_HOURS = 2;

    /**
     * 예매 정보와 현재 시각을 기준으로 적용할 수수료율을 계산합니다.
     */
    public double calculateFeeRate(LocalDateTime bookingTime, LocalDateTime gameTime, LocalDateTime now) {
        // 1. 취소 마감 시간 체크
        if (now.isAfter(gameTime.minusHours(CANCELLATION_DEADLINE_HOURS))) {
            return GAME_DAY_FEE_RATE;
        }

        LocalDate bookingDate = bookingTime.toLocalDate();
        LocalDate gameDate = gameTime.toLocalDate();
        LocalDate nowDate = now.toLocalDate();

        // 2. 예매 당일 밤 12시 이전
        if (nowDate.isEqual(bookingDate)) {
            return SAME_DAY_FEE_RATE;
        }

        // 3. 예매 익일 ~ 경기 전일
        if (nowDate.isAfter(bookingDate) && nowDate.isBefore(gameDate)) {
            return NEXT_DAY_TO_PRE_DAY_FEE_RATE;
        }

        // 4. 경기 당일
        if (nowDate.isEqual(gameDate)) {
            return GAME_DAY_FEE_RATE;
        }

        return GAME_DAY_FEE_RATE;
    }
}
