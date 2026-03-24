// src/store/stadium/seatStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SeatState, SeatRows, Seat } from "./types";

interface SeatStoreWithActions extends SeatState {
    setAdminMode: (mode: 'layout' | 'view') => void;
    setSelectedSeat: (seat: { rowName: string; index: number } | null) => void;
    setRows: (rows: SeatRows) => void;
    toggleSeatActive: (rowName: string, index: number) => void;
    updateViewImage: (rowName: string, index: number, imageUrl: string) => void;
    updateRowCount: (rowName: string, newCount: number) => void;
    addRow: () => void;
    deleteRow: (rowName: string) => void;
    saveLayout: (stadiumId: string) => Promise<void>;
    reset: () => void;
}

const initialState: SeatState = {
    rows: {
        "A": Array.from({ length: 15 }, (_, i) => ({ id: i, active: true, viewImage: null })),
        "B": Array.from({ length: 13 }, (_, i) => ({ id: i, active: true, viewImage: null })),
        "C": Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null })),
        "D": Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null }))
    },
    adminMode: 'layout',
    selectedSeat: null,
};

export const useSeatStore = create<SeatStoreWithActions>()(
    devtools(
        (set, get) => ({
            ...initialState,
            setAdminMode: (adminMode) => set({ adminMode }),
            setSelectedSeat: (selectedSeat) => set({ selectedSeat }),
            setRows: (rows) => set({ rows }),
            
            toggleSeatActive: (rowName, index) => {
                const { rows } = get();
                const newRow = [...rows[rowName]];
                newRow[index] = { ...newRow[index], active: !newRow[index].active };
                set({ rows: { ...rows, [rowName]: newRow } });
            },

            updateViewImage: (rowName, index, imageUrl) => {
                const { rows } = get();
                const newRow = [...rows[rowName]];
                newRow[index] = { ...newRow[index], viewImage: imageUrl };
                set({ rows: { ...rows, [rowName]: newRow } });
            },

            updateRowCount: (rowName, newCount) => {
                const { rows } = get();
                const currentSeats = rows[rowName];
                let newSeats: Seat[];
                
                if (newCount > currentSeats.length) {
                    newSeats = [
                        ...currentSeats,
                        ...Array.from({ length: newCount - currentSeats.length }, (_, i) => ({
                            id: currentSeats.length + i,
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
                const newRow = Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null }));
                set({ rows: { ...rows, [nextRowName]: newRow } });
            },

            deleteRow: (rowName) => {
                const { rows } = get();
                const { [rowName]: _, ...rest } = rows;
                set({ rows: rest });
            },

            saveLayout: async (stadiumId) => {
                const { rows } = get();
                try {
                    console.log(`${stadiumId}번 구장 레이아웃 저장 시도:`, rows);
                    // TODO: API 연동 (예: await updateStadiumSeats(stadiumId, rows))
                    alert('좌석 설정이 성공적으로 저장되었습니다.');
                } catch (error) {
                    console.error('저장 실패:', error);
                    alert('저장에 실패했습니다.');
                }
            },

            reset: () => set(initialState),
        }),
        { name: "SeatStore" },
    ),
);
