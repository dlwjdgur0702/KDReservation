// src/store/schedule/selectors.ts
import { useScheduleStore } from "./index";

export const scheduleSelectors = {
    useSchedules: () => useScheduleStore((state) => state.schedules),
    useLoading: () => useScheduleStore((state) => state.loading),
    useError: () => useScheduleStore((state) => state.error),
    useScheduleById: (id: number) =>
        useScheduleStore((state) =>
            state.schedules.find((schedule) => schedule.id === Number(id)),
        ),
};
