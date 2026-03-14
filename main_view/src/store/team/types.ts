// src/store/team/types.ts

export interface Stadium {
  id: number;
  name: string;
  address: string;
  totalSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface StadiumTeam {
  id: number;
  team: Team;
  stadium: Stadium;
  isHome: boolean;
  priority: number;
}

export interface Team {
  id: number;
  name: string;
  description?: string;
  foundationDate: string;
  stadiumTeams: StadiumTeam[];
}

export interface TeamState {
  teams: Team[];
  loading: boolean;
  error: string | null;
}
