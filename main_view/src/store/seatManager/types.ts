
export type SeatType = 'regular' | 'aisle' | 'pillar' | 'entrance';

export interface SeatManagerModel {
    id: number;
    seatType : SeatType;
    active: boolean;
    viewImage: string | null;
}

export type SeatRows = Record<string, SeatManagerModel[]>;

export interface SeatManagerState {
    rows: SeatRows;
    adminMode: 'layout' | 'view';
    currentType: SeatType;
    selectedSeat: { rowName: string; index: number } | null;
    loading: boolean;
    error: string | null;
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
}