import type { Seat, SeatViewpoint } from "../dto/Seat";

// export type SeatType = 'regular' | 'aisle' | 'pillar' | 'entrance';

// export interface SeatManagerModel {
//     id: number;
//     seatType : SeatType;
//     active: boolean;
//     viewImage: string | null;
//     obstructed: boolean;
//     hasViewpoint: boolean;
// }

// export type SeatRows = Record<string, SeatManagerModel[]>;

export type NewSeatRows = Record<string, Seat[]>;

export interface SeatManagerState {
    adminMode: 'layout' | 'view';

    // selectedSeat: { rowName: string; index: number } | null;
    loading: boolean;
    error: string | null;

    // new functions
    newRows: NewSeatRows;
    splitView: 'initial' | 'split';
    currentViewpoints: SeatViewpoint[];
    reservedSeats: Set<number>;
}   


export interface SeatManagerActions {
    setAdminMode: (mode: 'layout' | 'view') => void;
    setSplitView: (view: 'initial' | 'split') => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
    // new Functions
    setNewRows: (rows: NewSeatRows) => void;
    setCurrentViewpoints: (viewpoints: SeatViewpoint[]) => void;
    removeViewpoint: (viewpointId: number) => void;
    resetViewpoints: () => void;
    setReservedSeats: (seatIds: Set<number>) => void;
    setSelectSeat: (seat: Seat) => void;
    setLockSeat: (seat: Seat) => void;
    setLockSeats: (seatIds: Set<number>) => void;
    setAvailableSeats: (seatIds: Set<number>) => void;
    setAvailableSeat: (seat: Seat) => void;
}