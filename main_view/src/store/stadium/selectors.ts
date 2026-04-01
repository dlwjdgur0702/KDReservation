// src/store/stadium/selectors.ts
import { useStadiumStore } from "./index";

export const stadiumSelectors = {
    useStadiums: () => useStadiumStore((state) => state.stadiums),
    useLoading: () => useStadiumStore((state) => state.loading),
    useCurrentStadium: () => useStadiumStore((state) => state.currentStadium),
    useError: () => useStadiumStore((state) => state.error),
    useStadiumById: (id: number) =>
        useStadiumStore((state) =>
            state.stadiums.find((stadium) => stadium.id === Number(id)),
        ),
};
