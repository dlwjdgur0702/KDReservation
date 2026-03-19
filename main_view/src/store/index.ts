// src/store/index.ts

// Auth
export { useAuthStore } from "./auth/index";
export { authActions, authSelectors } from "./auth/actions";
export type { User, AuthState, AuthStore } from "./auth/types";

// Team
export { useTeamStore } from "./team/index";
export { teamActions } from "./team/actions";
export { teamSelectors } from "./team/selectors";
export type { Team, TeamState } from "./team/types";

// Stadium
export { useStadiumStore } from "./stadium/index";
export { stadiumActions } from "./stadium/actions";
export { stadiumSelectors } from "./stadium/selectors";
export type { Stadium, StadiumState, StadiumTeam } from "./stadium/types";

// Schedule
export { useScheduleStore } from "./schedule/index";
export { scheduleActions } from "./schedule/actions";
export { scheduleSelectors } from "./schedule/selectors";
export type {
    Schedule,
    ScheduleState,
    ScheduleSearchParams,
} from "./schedule/types";
