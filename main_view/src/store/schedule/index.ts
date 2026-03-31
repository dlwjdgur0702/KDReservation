// src/store/schedule/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { scheduleActions } from "./actions";
import type { ScheduleState, ScheduleSearchParams } from "./types";
import type { Schedule } from "../dto/Schedule";

interface ScheduleStateWithActions extends ScheduleState {
    // 데이터 액션
    setSchedules: (schedules: Schedule[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;

    // 페이징 액션
    setCurrentPage: (page: number) => void;
    setTotalPages: (totalPages: number) => void;
    setTotalElements: (totalElements: number) => void;

    // 필터 액션
    setFilters: (filters: ScheduleSearchParams) => void;
    updateFilter: (key: keyof ScheduleSearchParams, value: ScheduleSearchParams[keyof ScheduleSearchParams]) => void;
    resetFilters: () => void;

    // 상세페이지 액션
    setCurrentSchedule: (schedule: Schedule | null) => void;
    resetCurrentSchedule: () => void;
    setIsEditing: (isEditing: boolean) => void;
    fetchSchedule: (id: string) => Promise<void>;
}

const initialFilters: ScheduleSearchParams = {
    keyword: '',
    title: '',
    homeTeamId: undefined,
    awayTeamId: undefined,
    stadiumId: undefined,
    createdAfter: undefined,
    createdBefore: undefined,
    sort: 'createdAt',
    isDesc: true,
    page: 1,
    size: 10
};

const initialState: ScheduleState = {
    schedules: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 0,
    totalElements: 0,
    pageSize: 10,
    filters: initialFilters,
    currentSchedule: null,
    detailLoading: false,
    detailError: null,
    isEditing: false
};

export const useScheduleStore = create<ScheduleStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,

            // 데이터 액션
            setSchedules: (schedules) => set({ schedules }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set({
                ...initialState,
                currentSchedule: null,
                detailLoading: false,
                detailError: null,
                isEditing: false
            }),

            // 페이징 액션
            setCurrentPage: (currentPage) => set({ currentPage }),
            setTotalPages: (totalPages) => set({ totalPages }),
            setTotalElements: (totalElements) => set({ totalElements }),

            // 필터 액션
            setFilters: (filters) => set({ filters, currentPage: 1 }),
            updateFilter: (key, value) => set((state) => ({
                filters: { ...state.filters, [key]: value },
                currentPage: 1
            })),
            resetFilters: () => set({ filters: initialFilters, currentPage: 1 }),

            // 상세페이지 액션
            setCurrentSchedule: (currentSchedule) => set({ currentSchedule }),
            resetCurrentSchedule: () => set({
                currentSchedule: null,
                detailLoading: false,
                detailError: null,
                isEditing: false
            }),
            setIsEditing: (isEditing) => set({ isEditing }),
            fetchSchedule: async (id) => {
                try {
                    set({ detailLoading: true, detailError: null });
                    const data = await scheduleActions.fetchSchedule(Number(id));
                    set({ currentSchedule: data, detailLoading: false });
                } catch (error) {
                    set({
                        detailError: error instanceof Error ? error.message : '경기 일정을 불러오는데 실패했습니다.',
                        detailLoading: false
                    });
                }
            },
        }),
        { name: "ScheduleStore" },
    ),
);
