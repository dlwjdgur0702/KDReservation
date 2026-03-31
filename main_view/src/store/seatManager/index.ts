import { create } from "zustand";
import type { SeatManagerActions, SeatManagerModel, SeatManagerState, SeatType } from "./types";
import { devtools } from "zustand/middleware";


export type SeatManagerStore = SeatManagerState & SeatManagerActions;


const initialState: SeatManagerState = {
    rows: {},
    adminMode: 'layout',
    isObstructedMode: false,
    currentType: 'regular',
    selectedSeat: null,
    loading: false,
    error: null,
};

export const useSeatManagerStore = create<SeatManagerStore>()(
    devtools(
        (set, get) => ({
            ...initialState,
            setCurrentType: (type : SeatType) => set({ currentType: type }),
            setAdminMode: (adminMode) => set({ adminMode }),
            setObstructedMode: (isObstructedMode) => set({ isObstructedMode }),
            setSelectedSeat: (selectedSeat) => set({ selectedSeat }),
            setRows: (rows) => set({ rows }),

            toggleObstructedStatus: (rowName, index) => {
                const { rows } = get();
                if (rows[rowName] && rows[rowName][index]) {
                    const newRow = [...rows[rowName]];
                    const targetSeat = { ...newRow[index] };
                    
                    // 기존 값이 없으면 false로 간주하고 토글
                    targetSeat.isObstructed = !targetSeat.isObstructed;
                    
                    newRow[index] = targetSeat;
                    set({ rows: { ...rows, [rowName]: newRow } });
                }
            },

            toggleSeatActive: (rowName, index) => {
                const { rows, currentType } = get();
                if (rows[rowName] && rows[rowName][index]) {
                    const newRow = [...rows[rowName]];
                    const targetSeat = newRow[index];
                    const nextType = targetSeat.seatType === currentType ? 'aisle' : currentType;
                    
                    newRow[index] = { 
                        ...targetSeat, 
                        seatType: nextType,
                        active: nextType === 'regular' 
                    };
                    set({ rows: { ...rows, [rowName]: newRow } });
                }
            },

            updateViewImage: (rowName, index, imageUrl) => {
                const { rows } = get();
                if (rows[rowName] && rows[rowName][index]) {
                    const newRow = [...rows[rowName]];
                    newRow[index] = { ...newRow[index], viewImage: imageUrl };
                    set({ rows: { ...rows, [rowName]: newRow } });
                }
            },

            updateRowCount: (rowName, newCount) => {
                const { rows } = get();
                const currentSeats = rows[rowName];
                if (!currentSeats) return;

                let newSeats: SeatManagerModel[];
                if (newCount > currentSeats.length) {
                    newSeats = [
                        ...currentSeats,
                        ...Array.from({ length: newCount - currentSeats.length }, (_, i) => ({
                            id: Date.now() + i, // 고유 ID 생성
                            seatType: 'regular' as const,
                            active: true,
                            viewImage: null,
                            isObstructed: false
                        }))
                    ];
                } else {
                    newSeats = currentSeats.slice(0, newCount);
                }
                set({ rows: { ...rows, [rowName]: newSeats } });
            },

            addRow: () => {
                const { rows } = get();
                const rowNames = Object.keys(rows);
                const nextRowName = String.fromCharCode((rowNames[rowNames.length - 1] || '@').charCodeAt(0) + 1);
                const newRow = Array.from({ length: 10 }, (_, i) => ({ id: Date.now() + i, seatType: 'regular' as const, active: true, viewImage: null }));
                set({ rows: { ...rows, [nextRowName]: newRow } });
            },

            deleteRow: (rowName) => {
                const { rows } = get();
                const { [rowName]: _, ...rest } = rows;
                set({ rows: rest });
            },
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),
        }),
        { name: "SeatStore" },
    ),
);