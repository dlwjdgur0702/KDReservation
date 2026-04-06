import type { Seat, SeatViewpoint } from "../dto/Seat";

export type SeatType = 'regular' | 'aisle' | 'pillar' | 'entrance';

export interface SeatManagerModel {
    id: number;
    seatType : SeatType;
    active: boolean;
    viewImage: string | null;
    obstructed: boolean;
    hasViewpoint: boolean;
}

export type SeatRows = Record<string, SeatManagerModel[]>;

export type NewSeatRows = Record<string, Seat[]>;

export interface SeatManagerState {
    rows: SeatRows;
    adminMode: 'layout' | 'view';
    isObstructedMode: boolean;
    currentType: SeatType;
    selectedSeat: { rowName: string; index: number } | null;
    loading: boolean;
    error: string | null;


    // new functions
    newRows: NewSeatRows;
    currentViewpoints: SeatViewpoint[];
}   


export interface SeatManagerActions {
    
    setSelectedSeat: (seat: { rowName: string; index: number } | null) => void;
    setRows: (rows: SeatRows) => void;
    toggleSeatActive: (rowName: string, index: number) => void;
    toggleObstructedStatus: (rowName: string, index: number) => void;
    updateViewImage: (rowName: string, index: number, imageUrl: string) => void;
    updateRowCount: (rowName: string, newCount: number) => void;
    addRow: () => void;
    deleteRow: (rowName: string) => void;
    saveLayout: (sectionId: number, layoutData: SeatRows) => Promise<boolean>;
    fetchSeatsForSection: (sectionId: number) => Promise<void>;
    


    setAdminMode: (mode: 'layout' | 'view') => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
    // new Functions
    setNewRows: (rows: NewSeatRows) => void;
    setCurrentViewpoints: (viewpoints: SeatViewpoint[]) => void;
}