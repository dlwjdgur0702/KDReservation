// src/store/schedule/actions.ts

import { putPageResponseWithoutList } from "@/utils/paginationUtil.js";
import {
    searchSchedules,
    createSchedule,
    deleteSchedule,
    updateSchedule,
    getSchedule,
    getUpcomingSchedules,
    getSchedulesByMonth,
    getDetailSchedule,
} from "../../apis/schedule.js";
import type { Schedule } from "../dto/Schedule.js";
import { useScheduleStore } from "./index";
import type { ScheduleSearchParams } from "./types";

// export interface ScheduleListResponse {
//     dtoList?: any[];
//     totalPage?: number;
//     totalElements?: number;
//     currentPage?: number;
//     content?: any[];
//     totalCount?: number;
// }

export const scheduleActions = {
    /**
     * 경기 일정 목록 조회
     */
    fetchSchedules: async (searchParams?: ScheduleSearchParams) => {
        const { setLoading, setError, setSchedules, setPageResponse } =
            useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            // 1-based 페이지 번호를 백엔드로 전송
            const page = searchParams?.page ?? 1;
            const params = { ...searchParams, page };
            const data = await searchSchedules(params);
            
            const schedules = data.dtoList || data.content || [];
            setSchedules(schedules);

            // setFilters(searchParams || initialFilters);
            // new
            setPageResponse(putPageResponseWithoutList(data));

            return data;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 목록 조회 실패:", err);
            throw err;
        } finally {
            setLoading(false);
        }
    },

    /**
     * 경기 일정 생성
     */
    create: async (scheduleData: Schedule) => {
        const { setLoading, setError } = useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            await createSchedule(scheduleData);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 생성 실패:", err);
            throw err;
        } finally {
            setLoading(false);
        }
    },

    /**
     * 경기 일정 수정
     */
    update: async (scheduleId: number, scheduleData: Schedule) => {
        const { setLoading, setError } = useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            await updateSchedule(scheduleId, scheduleData);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 수정 실패:", err);
            throw err;
        } finally {
            setLoading(false);
        }
    },

    /**
     * 경기 일정 삭제
     */
    delete: async (scheduleId: number) => {
        const { setLoading, setError } = useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            await deleteSchedule(scheduleId);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 삭제 실패:", err);
            throw err;
        } finally {
            setLoading(false);
        }
    },

    /**
     * 경기 일정 상세 조회
     */
    fetchSchedule: async (scheduleId: number) => {
        const { setLoading, setError, setCurrentSchedule } = useScheduleStore.getState();
        try {
            setLoading(true);
            setError(null);
            const data = await getSchedule(scheduleId);
            
            setCurrentSchedule(data)
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            console.error("경기 일정 상세 조회 실패:", message);
            setError(message);
        } finally {
            setLoading(false);
        }
    },

    fetchScheduleDetail: async (scheduleId: number) => {
        const { setLoading, setError, setCurrentSchedule } = useScheduleStore.getState();
        try {
            setLoading(true);
            setError(null);
            const data = await getDetailSchedule(scheduleId);
            
            setCurrentSchedule(data)
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            console.error("경기 일정 상세 조회 실패:", message);
            setError(message);
        } finally {
            setLoading(false);
        }
    },

    /**
     * 다가오는 N일간의 경기 일정 조회
     */
    fetchUpcomingSchedules: async (days = 10) => {
        const { setLoading, setError, setSchedules } = useScheduleStore.getState();
        try {
            setLoading(true);
            setError(null);
            const data = await getUpcomingSchedules(days);
            setSchedules(data.dtoList || data || []);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            console.error("다가오는 경기 일정 조회 실패:", message);
            setError(message);
        } finally {
            setLoading(false);
        }
    },

    /**
     * 특정 달의 모든 경기 일정 조회
     */
    fetchSchedulesByMonth: async (year: number, month: number) => {
        const { setLoading, setError, setSchedules } = useScheduleStore.getState();
        try {
            setLoading(true);
            setError(null);
            const data = await getSchedulesByMonth(year, month);
            setSchedules(data.dtoList || data || []);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            console.error("월별 경기 일정 조회 실패:", message);
            setError(message);
        } finally {
            setLoading(false);
        }
    },
};
