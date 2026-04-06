import { create } from "zustand";
import type { SeatManagerActions, SeatManagerModel, SeatManagerState } from "./types";
import { devtools } from "zustand/middleware";

export type SeatManagerStore = SeatManagerState & SeatManagerActions;


const initialState: SeatManagerState = {
    rows: {},
    adminMode: 'layout',
    selectedSeat: null,
    loading: false,
    error: null,
    newRows: {},
    currentViewpoints: [],
};

export const useSeatManagerStore = create<SeatManagerStore>()(
    devtools(
        (set, get) => ({
            ...initialState,
            setAdminMode: (adminMode) => set({ adminMode }),
            setSelectedSeat: (selectedSeat) => set({ selectedSeat }),
            setRows: (rows) => set({ rows }),

            toggleSeatActive: (rowName, index) => {
                const { rows } = get();
                if (rows[rowName] && rows[rowName][index]) {
                    const newRow = [...rows[rowName]];
                    newRow[index] = { ...newRow[index], active: !newRow[index].active };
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
                            active: true,
                            viewImage: null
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
                const newRow = Array.from({ length: 10 }, (_, i) => ({ id: Date.now() + i, active: true, viewImage: null }));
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

            
            ////////// New Functions //////////////
            setNewRows: (newRows) => set({ newRows }),
            setCurrentViewpoints: (currentViewpoints) => set({ currentViewpoints }),
            resetViewpoints: () => set({ currentViewpoints: [] }),
        }),
        { name: "SeatStore" },
    ),
);