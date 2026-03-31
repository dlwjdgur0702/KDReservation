// src/store/calendar/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { CalendarStore } from "./types";

const getCurrentDate = () => {
    const now = new Date();
    return {
        year: now.getFullYear(),
        month: now.getMonth() + 1, // 1-based
    };
};

const initialState = {
    currentYear: getCurrentDate().year,
    currentMonth: getCurrentDate().month,
    schedules: [],
    schedulesByDate: new Map<string, any[]>(),
    loading: false,
    error: null,
};

export const useCalendarStore = create<CalendarStore>()(
    devtools(
        (set, get) => ({
            ...initialState,

            // State setters
            setCurrentYear: (currentYear) => set({ currentYear }),
            setCurrentMonth: (currentMonth) => set({ currentMonth }),

            setSchedules: (schedules) => {
                // schedulesByDate Map 생성
                const schedulesByDate = new Map<string, any[]>();
                schedules.forEach((schedule) => {
                    const dateKey = schedule.matchDate.split('T')[0]; // "YYYY-MM-DD"
                    if (!schedulesByDate.has(dateKey)) {
                        schedulesByDate.set(dateKey, []);
                    }
                    schedulesByDate.get(dateKey)!.push(schedule);
                });

                set({ schedules, schedulesByDate });
            },

            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),

            // Data fetching
            fetchByMonth: async (year, month) => {
                try {
                    set({ loading: true, error: null });
                    const { calendarActions } = await import('@/apis/schedule');
                    const data = await calendarActions.getSchedulesByMonth(year, month);
                    get().setSchedules(data);
                    set({ loading: false });
                } catch (error) {
                    set({
                        error: error instanceof Error ? error.message : '경기 일정을 불러오는데 실패했습니다.',
                        loading: false
                    });
                }
            },

            fetchUpcomingDays: async (days = 10) => {
                try {
                    set({ loading: true, error: null });
                    const { calendarActions } = await import('@/apis/schedule');
                    const data = await calendarActions.getUpcomingSchedules(days);
                    get().setSchedules(data);
                    set({ loading: false });
                } catch (error) {
                    set({
                        error: error instanceof Error ? error.message : '경기 일정을 불러오는데 실패했습니다.',
                        loading: false
                    });
                }
            },

            // Navigation
            previousMonth: () => {
                const { currentYear, currentMonth } = get();
                if (currentMonth === 1) {
                    set({ currentYear: currentYear - 1, currentMonth: 12 });
                } else {
                    set({ currentMonth: currentMonth - 1 });
                }
            },

            nextMonth: () => {
                const { currentYear, currentMonth } = get();
                if (currentMonth === 12) {
                    set({ currentYear: currentYear + 1, currentMonth: 1 });
                } else {
                    set({ currentMonth: currentMonth + 1 });
                }
            },

            goToToday: () => {
                const { year, month } = getCurrentDate();
                set({
                    currentYear: year,
                    currentMonth: month
                });
            },

            // Reset
            reset: () => set({
                ...initialState,
                currentYear: getCurrentDate().year,
                currentMonth: getCurrentDate().month,
            }),
        }),
        { name: "CalendarStore" },
    ),
);
