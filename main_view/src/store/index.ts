// src/store/index.ts
// DTO
export type { Image } from "./image/types";
export type { Team } from "./dto/Team";
export type { Stadium } from "./dto/Stadium";
export type { Schedule } from "./dto/Schedule";
export type { SeatSection } from "./dto/SeatSection";
export type { Seat, SeatType } from "./dto/Seat";

// Calendar
export { useCalendarStore } from "./calendar/index";

// Auth
export { loginActions } from "./login/actions";
export { loginSelectors } from "./login/selectors";
export { useLoginStore } from "./login/index";
export type { LoginParams, LoginState, User } from "./login/types";

// Team
export { useTeamStore } from "./team/index";
export { teamActions } from "./team/actions";
export { teamSelectors } from "./team/selectors";
export type { TeamState } from "./team/types";

// Stadium
export { useStadiumStore } from "./stadium/index";
export { stadiumActions } from "./stadium/actions";
export { stadiumSelectors } from "./stadium/selectors";
export type { StadiumState } from "./stadium/types";

// Schedule
export { useScheduleStore } from "./schedule/index";
export { scheduleActions } from "./schedule/actions";
export { scheduleSelectors } from "./schedule/selectors";
export type {
    ScheduleState,
    ScheduleSearchParams,
} from "./schedule/types";

// SeatSection
export { useSeatSectionStore } from "./seatSection/index";
export { seatSectionActions } from "./seatSection/actions";
export { seatSectionSelectors } from "./seatSection/selectors";
export type { SeatSectionState } from "./seatSection/types";

// SeatSelection
export { useSeatSelectionStore } from "./seatSelection/index";
export type { SeatSelectionStore } from "./seatSelection/index";
export { seatSelectionActions } from "./seatSelection/actions";
export { seatSelectionSelectors } from "./seatSelection/selectors";
export { seatSelectionUtils } from "./seatSelection/selectors";
export type {
    SeatStatus,
    SeatWithStatus,
    ScheduleSeatMessage,
    SeatSelectionState,
    SeatSelectionActions,
} from "./seatSelection/types";

// Seat Manager
export { useSeatManagerStore } from "./seatManager/index";
export { seatManagerActions } from "./seatManager/actions";
export { useSeatManagerSelectors } from "./seatManager/selectors";
export type { SeatManagerState } from "./seatManager/types";


