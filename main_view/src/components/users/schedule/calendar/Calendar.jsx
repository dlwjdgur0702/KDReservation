import React, { useEffect } from 'react';
import { useCalendarStore } from '@/store/calendar';
import CalendarHeader from './CalendarHeader';
import CalendarGrid from './CalendarGrid';

/**
 * Calendar 공통 컴포넌트
 *
 * @description
 * 월별 경기 일정을 표시하는 달력 컴포넌트입니다.
 *
 * @example
 * // 기본 사용 (현재 달)
 * <Calendar />
 *
 * @example
 * // 다른 컴포넌트 안에서 사용 (배경 없음)
 * <Calendar embedded />
 *
 * @example
 * // 특정 연/월 지정
 * const { setCurrentYear, setCurrentMonth, fetchByMonth } = useCalendarStore();
 * useEffect(() => {
 *   setCurrentYear(2026);
 *   setCurrentMonth(3);
 * }, []);
 * <Calendar />
 */
const Calendar = ({ embedded = false }) => {
    const {
        currentYear,
        currentMonth,
        fetchByMonth,
        fetchUpcomingDays
    } = useCalendarStore();

    // 월 변경 시 데이터 조회
    useEffect(() => {
        // fetchByMonth(currentYear, currentMonth);
        fetchUpcomingDays();
    }, [currentYear, currentMonth, fetchByMonth, fetchUpcomingDays]);

    return (
        <div className={embedded ? '' : 'bg-slate-50'}>
            <CalendarHeader />
            <CalendarGrid />
        </div>
    );
};

export default Calendar;
