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
                    console.log(`${sectionId}번 섹션 좌석 레이아웃 저장 시도:`, layoutData);
                    
                    // Mocking backend persistence using LocalStorage
                    localStorage.setItem(`seats_${sectionId}`, JSON.stringify(layoutData));
                    
                    // Simulate network delay
                    await new Promise(resolve => setTimeout(resolve, 500)); 
                    
                    console.log("좌석 레이아웃 로컬 스토리지 저장 완료");
                    return true; // 성공 시 true 반환
                } catch (error) {
                    console.error('좌석 레이아웃 저장 실패:', error);
                    return false; // 실패 시 false 반환
                }
            },

            // New action to fetch seats from LocalStorage
            fetchSeatsForSection: async (sectionId) => {
                set({ loading: true, error: null });
                try {
                    console.log(`${sectionId}번 섹션 좌석 데이터 조회 (LocalStorage)`);
                    
                    // Simulate network delay
                    await new Promise(resolve => setTimeout(resolve, 300));

                    // Fetch from LocalStorage
                    const storedData = localStorage.getItem(`seats_${sectionId}`);
                    const data: SeatRows = storedData ? JSON.parse(storedData) : {};
                    
                    set({ rows: data, loading: false });
                } catch (err) {
                    const message = err instanceof Error ? err.message : "좌석 정보 조회 중 오류가 발생했습니다.";
                    set({ error: message, loading: false });
                    console.error("좌석 정보 조회 실패:", err);
                }
            },

            reset: () => set(initialState),
        }),
        { name: "SeatStore" },
    ),
);
