import type { Stadium } from "../dto/Stadium";

export interface StadiumState {
    stadiums: Stadium[];
    loading: boolean;
    error: string | null;
    currentStadium: Stadium | null;
}
