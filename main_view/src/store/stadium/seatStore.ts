import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SeatState, SeatRows, Seat } from "./types";
// @ts-expect-error - .js file import
import api from "../../apis/axios.js";

interface SeatStoreWithActions extends SeatState {
    setAdminMode: (mode: 'layout' | 'view') => void;
    setSelectedSeat: (seat: { rowName: string; index: number } | null) => void;
    setRows: (rows: SeatRows) => void;
    toggleSeatActive: (rowName: string, index: number) => void;
    updateViewImage: (rowName: string, index: number, imageUrl: string) => void;
    updateRowCount: (rowName: string, newCount: number) => void;
    addRow: () => void;
    deleteRow: (rowName: string) => void;
    saveLayout: (sectionId: string, layoutData: SeatRows) => Promise<boolean>;
    fetchSeatsForSection: (sectionId: string) => Promise<void>;
    reset: () => void;
}

const initialState: SeatState = {
    rows: {},
    adminMode: 'layout',
    selectedSeat: null,
    loading: false,
    error: null,
};

const transformSeatListToRows = (seatList: any[]) => {
    if (!Array.isArray(seatList)) return {};
    const rows: any = {};
    
    seatList.forEach((seat) => {
        const rowName = seat.rowName || 'A';
        if (!rows[rowName]) rows[rowName] = [];
        
        // 💡 디버깅용: 5, 6번 자리 데이터가 어떻게 들어오는지 직접 확인해보세요.
        console.log(`행: ${rowName}, 번호: ${seat.seatNumber}, 타입: ${typeof seat.seatNumber}`);

        // 💡 판별 조건 보강: seatNumber가 null, undefined, 빈 문자열("")이 아닐 때만 true
        const isActualSeat = 
            seat.seatNumber !== null && 
            seat.seatNumber !== undefined && 
            String(seat.seatNumber).trim() !== "";
        
        rows[rowName].push({
            ...seat,
            active: isActualSeat 
        });
    });
    return rows;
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

                let newSeats: Seat[];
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

            saveLayout: async (sectionId, layoutData) => {
                try {
                    const response = await api.post(`/seatsections/${sectionId}/seats`, { rows: layoutData });
                    if (response.status === 200 || response.status === 201) {
                        return true;
                    }
                    return false;
                } catch (error) {
                    console.error('좌석 저장 실패:', error);
                    return false;
                }
            },

            fetchSeatsForSection: async (sectionId) => {
                set({ loading: true, error: null });
                try {
                    const response = await api.get(`/seats/section/${sectionId}`);
                    // 💡 반드시 transformSeatListToRows를 거쳐서 active 필드를 생성해야 함
                    const transformedData = transformSeatListToRows(response.data);
                    
                    console.log("🔥 최종 변환된 데이터(active 필드 확인):", transformedData);
                    set({ rows: transformedData, loading: false });
                } catch (err) {
                    const message = err instanceof Error ? err.message : "조회 중 오류 발생";
                    set({ error: message, loading: false });
                }
            },

            reset: () => set(initialState),
        }),
        { name: "SeatStore" },
    ),
);