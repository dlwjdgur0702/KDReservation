import type { Image } from "../image/types";
import type { StadiumTeam } from "./Stadium";

export interface Team {
    id: number;
    name: string;
    description?: string;
    foundationDate: string;
    stadiumTeams?: StadiumTeam[];
    logo?: Image;
}