// src/store/schedule/actions.ts

import {
    searchSchedules,
    createSchedule,
    deleteSchedule,
    updateSchedule,
    getSchedule,
    // @ts-expect-error - .js file import
} from "../../apis/schedule.js";
import { useScheduleStore } from "./index";
import type { ScheduleSearchParams } from "./types";

export interface ScheduleListResponse {
    dtoList?: any[];
    totalPage?: number;
    totalElements?: number;
    currentPage?: number;
    content?: any[];
    totalCount?: number;
}

export const scheduleActions = {
    /**
     * 경기 일정 목록 조회
     */
    fetchSchedules: async (searchParams?: ScheduleSearchParams) => {
        const { setLoading, setError, setSchedules, setCurrentPage, setTotalPages, setTotalElements } =
            useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            // 1-based 페이지 번호를 백엔드로 전송
            const page = searchParams?.page ?? 1;
            const params = { ...searchParams, page };
            const data: ScheduleListResponse = await searchSchedules(params);

            const schedules = data.dtoList || data.content || [];
            setSchedules(schedules);
            setCurrentPage(page); // 1-based 그대로 사용

            // 백엔드 PageResponseDTO는 totalCount 필드를 사용
            const totalCount = data.totalCount ?? 0;
            const pageSize = searchParams?.size ?? 10;
            const totalPageCount = totalCount > 0 ? Math.ceil(totalCount / pageSize) : 0;

            setTotalPages(totalPageCount);
            setTotalElements(totalCount);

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
    create: async (scheduleData: any) => {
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
    update: async (scheduleId: number, scheduleData: any) => {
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
            // const data = await getSchedule(scheduleId);
            
            // --- 더미 데이터 추가 ---
            const data = {
                id: scheduleId,
                matchDate: "2026-04-06T18:30:00",
                match: {
                    id: 1,
                    homeTeam: { id: 1, name: "SSG 랜더스", logoUrl: "" },
                    awayTeam: { id: 2, name: "한화 이글스", logoUrl: "" },
                    stadium: {
                        id: 1,
                        stadiumName: "인천 SSG 랜더스필드",
                        address: "인천광역시 미추홀구 매소홀로 618"
                    }
                }
            };
            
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
};
