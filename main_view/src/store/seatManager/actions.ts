
import { useSeatManagerStore } from ".";
// @ts-expect-error - .js file import
import { saveSeatsToSection } from "../../apis/section";
// @ts-expect-error - .js file import
import { getSeatsBySection } from "../../apis/seat";
import type { SeatRows } from "./types";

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
    toggleObstructedStatus: (rowName: string, index: number) => {
        const { rows, setRows } = useSeatManagerStore.getState();
        const newRows = { ...rows };
        const targetSeat = newRows[rowName][index];

        if (targetSeat) {
            newRows[rowName][index] = {
                ...targetSeat,
                isObstructed: !targetSeat.isObstructed // true <-> false 토글
            };
            setRows(newRows);
        }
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
            active: isActualSeat,
            isObstructed: seat.isObstructed || false
        });
    });
    return rows;
};