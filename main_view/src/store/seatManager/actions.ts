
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
            console.log("전송 데이터 확인:", layoutData);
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
    }
};

const transformSeatListToRows = (seatList: any[]) => {
    if (!Array.isArray(seatList)) return {};
    const rows: SeatRows = {};

    seatList.forEach((seat) => {
        const rowName = seat.rowName || 'A';
        if (!rows[rowName]) rows[rowName] = [];

        const isObstructedValue = seat.isObstructed === true || seat.obstructed === true;

        // const isActualSeat =
        //     seat.seatNumber !== null &&
        //     seat.seatNumber !== undefined &&
        //     String(seat.seatNumber).trim() !== "";

        rows[rowName].push({
            ...seat,
            isObstructed: isObstructedValue,
            obstructed: isObstructedValue,
            active: seat.seatNumber !== null
        });
    });
    return rows;
};