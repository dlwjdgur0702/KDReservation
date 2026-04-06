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
    newRows: {},
    currentViewpoints: [],
};

export const useSeatManagerStore = create<SeatManagerStore>()(
    devtools(
        (set, get) => ({
            ...initialState,
            setCurrentType: (type: SeatType) => set({ currentType: type }),
            setAdminMode: (adminMode) => set({ adminMode }),
            setObstructedMode: (isObstructedMode: boolean) => set({ isObstructedMode }),
            setSelectedSeat: (selectedSeat) => set({ selectedSeat }),
            setRows: (rows) => set({ rows }),

            toggleObstructedStatus: (rowName, index) => {
                const { rows } = get();
                if (rows[rowName] && rows[rowName][index]) {
                    const newRow = [...rows[rowName]];
                    newRow[index] = {
                        ...newRow[index],
                        obstructed: !newRow[index].obstructed
                    };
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
                        active: nextType === 'regular' // 💡 정의된 active 속성 사용
                    };
                    set({ rows: { ...rows, [rowName]: newRow } });
                }
            },

            updateViewImage: (rowName, index, imageUrl) => {
                const { rows } = get();
                if (rows[rowName] && rows[rowName][index]) {
                    const newRow = [...rows[rowName]];
                    newRow[index] = { 
                        ...newRow[index], 
                        viewImage: imageUrl,
                        hasViewpoint: true // 💡 이미지가 추가되면 viewpoint도 true
                    };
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
                        ...Array.from({ length: newCount - currentSeats.length }, (_, i): SeatManagerModel => ({
                            id: Date.now() + i,
                            seatType: 'regular',
                            active: true, // 💡 필수 속성 추가
                            viewImage: null,
                            obstructed: false,
                            hasViewpoint: false, // 💡 필수 속성 추가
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
                const lastRowName = rowNames[rowNames.length - 1] || '@';
                const nextRowName = String.fromCharCode(lastRowName.charCodeAt(0) + 1);

                const newRow: SeatManagerModel[] = Array.from({ length: 10 }, (_, i) => ({
                    id: Date.now() + i,
                    seatType: 'regular',
                    active: true,
                    viewImage: null,
                    obstructed: false,
                    hasViewpoint: false,
                }));
                set({ rows: { ...rows, [nextRowName]: newRow } });
            },

            deleteRow: (rowName) => {
                const { rows } = get();
                const { [rowName]: _, ...rest } = rows;
                set({ rows: rest });
            },
            
            // API 관련 액션들 (필요에 따라 fetch/axios 로직 추가)
            saveLayout: async (sectionId, layoutData) => {
                // 저장 로직 구현...
                return true;
            },
            fetchSeatsForSection: async (sectionId) => {
                // 페치 로직 구현...
            },

            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),

            
            ////////// New Functions //////////////
            setNewRows: (newRows) => set({ newRows }),
            setCurrentViewpoints: (currentViewpoints) => set({ currentViewpoints }),
        }),
        { name: "SeatStore" },
    ),
);