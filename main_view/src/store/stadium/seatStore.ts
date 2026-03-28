// src/store/stadium/seatStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SeatState, SeatRows, Seat } from "./types";
// @ts-expect-error - .js file import (assuming api.js exists for actual API calls)
import api from "../../apis/axios.js"; // 실제 API 호출을 위한 import

interface SeatStoreWithActions extends SeatState {
    setAdminMode: (mode: 'layout' | 'view') => void;
    setSelectedSeat: (seat: { rowName: string; index: number } | null) => void;
    setRows: (rows: SeatRows) => void;
    toggleSeatActive: (rowName: string, index: number) => void;
    updateViewImage: (rowName: string, index: number, imageUrl: string) => void;
    updateRowCount: (rowName: string, newCount: number) => void;
    addRow: () => void;
    deleteRow: (rowName: string) => void;
    saveLayout: (sectionId: string, layoutData: SeatRows) => Promise<boolean>; // sectionId 사용, boolean 반환
    fetchSeatsForSection: (sectionId: string) => Promise<void>; // 좌석 조회 액션 추가
    reset: () => void;
}

const initialState: SeatState = {
    rows: {}, // 더미 데이터 제거 및 빈 객체로 초기화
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
        rows[rowName].push({
            ...seat,
            active: seat.seatType === 'regular'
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
                if (!currentSeats) return; // rowName not found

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

            // Modified saveLayout to use LocalStorage for persistence (Mocking backend)
            saveLayout: async (sectionId, layoutData) => {
                try {
                    console.log(`${sectionId}번 섹션 좌석 저장 시도:`, layoutData);

                    // 로컬 스토리지 대신 실제 백엔드 API 호출
                    const response = await api.post(`/seatsections/${sectionId}/seats`, { rows: layoutData });

                    if (response.status === 200) {
                        console.log("백엔드 DB 저장 완료");
                        // 저장 성공 시 로컬 스토리지 데이터는 이제 지워도 돼
                        localStorage.removeItem(`seats_${sectionId}`);
                        return true;
                    }
                    return false;
                } catch (error) {
                    console.error('좌석 저장 실패:', error);
                    return false;
                }
            },

            // New action to fetch seats from LocalStorage
            fetchSeatsForSection: async (sectionId) => {
                set({ loading: true, error: null });
                try {
                    console.log(`${sectionId}번 섹션 데이터 백엔드 조회 중...`);

                    // 로컬 스토리지 대신 백엔드에서 데이터 가져오기
                    const response = await api.get(`/seats/section/${sectionId}`);
                    // 리스트를 { A: [], B: [] } 형태로 변환해서 저장!
                    const transformedData = transformSeatListToRows(response.data);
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
