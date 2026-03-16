// src/store/schedule/index.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Schedule, ScheduleState } from "./types";

interface ScheduleStateWithActions extends ScheduleState {
    setSchedules: (schedules: Schedule[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState: ScheduleState = {
    schedules: [],
    loading: true,
    error: null,
};

export const useScheduleStore = create<ScheduleStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setSchedules: (schedules) => set({ schedules }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        { name: "ScheduleStore" },
    ),
);
