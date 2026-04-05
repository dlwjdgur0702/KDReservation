
import { useSeatManagerStore } from ".";
// @ts-expect-error - .js file import
import { saveSeatsToSection } from "../../apis/section";
// @ts-expect-error - .js file import
import { getSeatsBySection, createSeatsInRow as createSeatsInRowApi, updateSeatsInRow as updateSeatsInRowApi, deleteSeatsInRow as deleteSeatsInRowApi, getSeatWithViewpoints, addSeatViewpoints, removeSeatViewpoints, updateSeatType as updateSeatTypeApi, updateSeatsTypes } from "../../apis/seat";
import type { SeatRows } from "./types";
import type { Seat, SeatType } from "../dto/Seat";

export const seatManagerActions = {
    saveLayout: async (sectionId: number, layoutData: SeatRows) => {
        const { setLoading, setError } = useSeatManagerStore.getState();
        try {
            setLoading(true);
            setError(null);
            // saveSeatsToSection은 res.data를 직접 반환하므로, 성공하면 데이터가 있음
            const result = await saveSeatsToSection(sectionId, layoutData);
            return result !== undefined && result !== null;
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "저장 중 오류 발생";
            console.error("좌석 저장 실패:", err);
            setError(message);
            return false;
        } finally {
            setLoading(false);
        }
    },
    fetchSeatsForSection: async (sectionId: number) => {
        const { setLoading, setError, setRows } = useSeatManagerStore.getState();
        try {
            setLoading(true);
            setError(null);
            const seatData = await getSeatsBySection(sectionId);
            const transformedData = transformSeatListToRows(seatData);
            setRows(transformedData);
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "조회 중 오류 발생";
            setError(message);
            console.error("좌석 조회 실패:", err);
        } finally {
            setLoading(false);
        }
    },

    ///////////// New Functions /////////////
    createSeatsInRow: async (sectionId: number, seatCount: number) => {
        await seatManagerTryActionController(async () => {
            const result = await createSeatsInRowApi(sectionId, seatCount);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            // 기존 newRows에 새로운 결과를 append
            setNewRows({ ...newRows, ...result });
        });
    },
    updateSeatsInRow: async (sectionId: number, seatCount: number, rowName: string) => {
        await seatManagerTryActionController(async () => {
            const result = await updateSeatsInRowApi(sectionId, seatCount, rowName);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            // 특정 row만 업데이트
            setNewRows({ ...newRows, [rowName]: result[rowName] || result });
        });
    },
    deleteSeatsInRow: async (sectionId: number, rowName: string) => {
        await seatManagerTryActionController(async () => {
            await deleteSeatsInRowApi(sectionId, rowName);
        });
    },
    getSeatAsGrid: async (sectionId: number) => {
        await seatManagerTryActionController(async () => {
            const seatData = await getSeatsBySection(sectionId);
            const { setNewRows } = useSeatManagerStore.getState();
            // 백엔드에서 이미 transform되어 오므로 그냥 newRows에 넣기
            setNewRows(seatData);
        });
    },
    getSeatsInRow: async (sectionId: number, rowName: string) => {
        await seatManagerTryActionController(async () => {
            const seatData = await getSeatsBySection(sectionId);
            const filteredRow = seatData.filter((seat: Seat) => seat.rowName === rowName);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            // 특정 rows만 업데이트
            setNewRows({ ...newRows, [rowName]: filteredRow });
        });
    },
    updateSeatType: async (seatId: number, seatType: SeatType) => {
        await seatManagerTryActionController(async () => {
            const updatedRow = await updateSeatTypeApi(seatId, seatType);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            setNewRows({ ...newRows, [updatedRow.rowName]: updatedRow })
        });
    },
    updateSeatsTypes: async (sectionId: number, rowName: string, types: SeatType[]) => {
        await seatManagerTryActionController(async () => {
            const updatedRow = await updateSeatsTypes(sectionId, rowName, types);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            setNewRows({ ...newRows, [rowName]: updatedRow });
        });
    },
    addSeatViewpoints: async (seatId: number, files: File[]) => {
        await seatManagerTryActionController(async () => {
            const seat = await addSeatViewpoints(seatId, files);
            const { setCurrentViewpoints } = useSeatManagerStore.getState();
            // 결과를 currentViewpoints에 설정
            setCurrentViewpoints(seat.viewpoints);
        });
    },
    deleteSeatViewpoints: async (seatId: number, viewpointIds: number[]) => {
        await seatManagerTryActionController(async () => {
            await removeSeatViewpoints(seatId, viewpointIds);
            const { currentViewpoints, setCurrentViewpoints } = useSeatManagerStore.getState();
            // currentViewpoints에서 삭제된 viewpointIds 제거
            const updated = currentViewpoints.filter(vp => !viewpointIds.includes(vp.id));
            setCurrentViewpoints(updated);
        });
    },
    getSeatViewpoints: async (seatId: number) => {
        await seatManagerTryActionController(async () => {
            const seat = await getSeatWithViewpoints(seatId);
            const { setCurrentViewpoints } = useSeatManagerStore.getState();
            // 결과를 currentViewpoints에 설정
            setCurrentViewpoints(seat.viewpoints);
        });
    },
};

const seatManagerTryActionController = async (action: () => Promise<void>) => {
    const { setLoading, setError } = useSeatManagerStore.getState();

    try {
        setLoading(true);
        setError(null);
        await action();
    } catch (err) {
        const message =
            err instanceof Error
                ? err.message
                : "알 수 없는 오류가 발생했습니다";
        setError(message);
    } finally {
        setLoading(false);
    }
};

const transformSeatListToRows = (seatList: any[]) => {
    if (!Array.isArray(seatList)) return {};
    const rows: SeatRows = {};

    seatList.forEach((seat) => {
        const rowName = seat.rowName || 'A';
        if (!rows[rowName]) rows[rowName] = [];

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