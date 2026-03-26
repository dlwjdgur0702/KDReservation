// src/store/index.ts
// Auth
export { loginActions } from "./login/actions";
export { loginSelectors } from "./login/selectors";
export { useLoginStore } from "./login/index";
export type { LoginParams, LoginState, User } from "./login/types";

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

// SeatSection
export { useSeatSectionStore } from "./seatSection/index";
export { seatSectionActions } from "./seatSection/actions";
export { seatSectionSelectors } from "./seatSection/selectors";
export type { SeatSection, SeatSectionState } from "./seatSection/types";

// SeatSelection
export { useSeatSelectionStore } from "./seatSelection/index";
export type { SeatSelectionStore } from "./seatSelection/index";
export { seatSelectionActions } from "./seatSelection/actions";
export { seatSelectionSelectors } from "./seatSelection/selectors";
export { seatSelectionUtils } from "./seatSelection/selectors";
export type {
    Seat,
    SeatType,
    SeatStatus,
    SeatWithStatus,
    ScheduleSeatMessage,
    SeatSelectionState,
    SeatSelectionActions,
} from "./seatSelection/types";
