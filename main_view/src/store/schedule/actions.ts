// src/store/schedule/actions.ts

import {
    searchSchedules,
    createSchedule,
    deleteSchedule,
    updateSchedule,
    // @ts-expect-error - .js file import
} from "../../apis/schedule.js";
import { useScheduleStore } from "./index";
import type { ScheduleSearchParams } from "./types";

export const scheduleActions = {
    fetchSchedules: async (searchParams?: ScheduleSearchParams) => {
        const { setLoading, setError, setSchedules } =
            useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            const data = await searchSchedules(searchParams || {});
            setSchedules(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 목록 조회 실패:", err);
        } finally {
            setLoading(false);
        }
    },
    create: async (scheduleData: unknown) => {
        const { setLoading, setError, setSchedules } =
            useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            await createSchedule(scheduleData);
            const data = await searchSchedules({});
            setSchedules(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 생성 실패:", err);
        } finally {
            setLoading(false);
        }
    },
    update: async (scheduleId: number, scheduleData: unknown) => {
        const { setLoading, setError, setSchedules } =
            useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            await updateSchedule(scheduleId, scheduleData);
            const data = await searchSchedules({});
            setSchedules(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 수정 실패:", err);
        } finally {
            setLoading(false);
        }
    },
    delete: async (scheduleId: number) => {
        const { setLoading, setError, setSchedules } =
            useScheduleStore.getState();

        try {
            setLoading(true);
            setError(null);
            await deleteSchedule(scheduleId);
            const data = await searchSchedules({});
            setSchedules(data);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("경기 일정 삭제 실패:", err);
        } finally {
            setLoading(false);
        }
    },
};
