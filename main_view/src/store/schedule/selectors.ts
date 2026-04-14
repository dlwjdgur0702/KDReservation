// src/store/schedule/selectors.ts
import { useScheduleStore } from "./index";

export const scheduleSelectors = {
    useSchedules: () => useScheduleStore((state) => state.schedules),
    useLoading: () => useScheduleStore((state) => state.loading),
    useError: () => useScheduleStore((state) => state.error),
    useCurrentSchedule: () => useScheduleStore((state) => state.currentSchedule),
    useFilters: () => useScheduleStore((state) => state.filters),

    usePagination: () => useScheduleStore((state) => state.pageResponse)
};
