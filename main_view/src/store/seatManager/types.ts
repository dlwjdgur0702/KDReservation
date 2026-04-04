import type { Seat, SeatViewpoint } from "../dto/Seat";



export interface SeatManagerModel {
    id: number;
    active: boolean;
    viewImage: string | null;
}

export type SeatRows = Record<string, SeatManagerModel[]>;

export type NewSeatRows = Record<string, Seat[]>;

export interface SeatManagerState {
    rows: SeatRows;
    adminMode: 'layout' | 'view';
    selectedSeat: { rowName: string; index: number } | null;
    loading: boolean;
    error: string | null;

    newRows: NewSeatRows;
    currentViewpoints: SeatViewpoint[];
}

export interface SeatManagerActions {
    setAdminMode: (mode: 'layout' | 'view') => void;
    setSelectedSeat: (seat: { rowName: string; index: number } | null) => void;
    setRows: (rows: SeatRows) => void;
    toggleSeatActive: (rowName: string, index: number) => void;
    updateViewImage: (rowName: string, index: number, imageUrl: string) => void;
    updateRowCount: (rowName: string, newCount: number) => void;
    addRow: () => void;
    deleteRow: (rowName: string) => void;
    saveLayout: (sectionId: number, layoutData: SeatRows) => Promise<boolean>;
    fetchSeatsForSection: (sectionId: number) => Promise<void>;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;

    // new Functions
    setNewRows: (rows: NewSeatRows) => void;
    addNewRow: (row: NewSeatRows) => void;
    updateNewRow: (row: NewSeatRows) => void;
    deleteNewRow: (row: NewSeatRows) => void;

    // Seat CRUD
    // createSeatsInRow: (sectionId: number, seatCount: number) => Promise<void>;
    // updateSeatsInRow: (sectionId: number, seatCount: number, rowName: string) => Promise<void>;
    // deleteSeatsInRow: (sectionId: number, rowName: string) => Promise<void>;
    // getSeatAsGrid: (sectionId: number) => Promise<void>;
    // getSeatsInRow: (sectionId: number, rowName: string) => Promise<void>;
    // updateSeatType: (seatId: number, seatType: string) => Promise<void>;
    // addSeatViewpoints: (seatId: number, files: File[]) => Promise<void>;
    // deleteSeatViewpoints: (seatId: number, viewpointIds: number[]) => Promise<void>;
    // getSeatViewpoints: (seatId: number) => Promise<void>;

    setCurrentViewpoints: (viewpoints: SeatViewpoint[]) => void;
}