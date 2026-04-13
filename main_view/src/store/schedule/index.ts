// src/store/schedule/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { ScheduleState, ScheduleSearchParams } from "./types";
import type { Schedule } from "../dto/Schedule";
import { pageResponseInit, type PageResponse } from "../dto/PageResponse";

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
    setPageResponse: (pageResponse: PageResponse) => void;
}

export const initialFilters: ScheduleSearchParams = {
    keyword: '',
    title: '',
    homeTeamId: undefined,
    awayTeamId: undefined,
    stadiumId: undefined,
    createdAfter: undefined,
    createdBefore: undefined,
    matchDateFrom: undefined,
    matchDateTo: undefined,
    sort: 'createdAt',
    isDesc: true,
    page: 1,
    size: 10
};

const initialState: ScheduleState = {
    schedules: [],
    loading: false,
    error: null,
    filters: initialFilters,
    currentSchedule: null,
    detailLoading: false,
    detailError: null,
    isEditing: false,
    pageResponse: pageResponseInit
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
            setFilters: (filters) => set({ filters }),
            // 페이징 액션
            updateFilter: (key, value) => set((state) => ({
                filters: { ...state.filters, [key]: value === '' || value == null ? null : value },
                // pageResponse: pageResponseInit
            })),
            resetFilters: () => set({ filters: initialFilters }),

            // 상세페이지 액션
            setCurrentSchedule: (currentSchedule) => set({ currentSchedule }),
            resetCurrentSchedule: () => set({
                currentSchedule: null,
                detailLoading: false,
                detailError: null,
                isEditing: false
            }),
            setIsEditing: (isEditing) => set({ isEditing }),

            // 페이징
            setPageResponse: (pageResponse) => set({ pageResponse })
        }),
        { name: "ScheduleStore" },
    ),
);
