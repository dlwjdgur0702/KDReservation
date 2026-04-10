import type { Seat, SeatViewpoint } from "../dto/Seat";



export interface SeatManagerModel {
    id: number;
    active: boolean;
    viewImage: string | null;
}

export type SeatRows = Record<string, SeatManagerModel[]>;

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
    resetViewpoints: () => void;

}