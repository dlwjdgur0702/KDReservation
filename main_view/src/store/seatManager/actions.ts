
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
            const response = await saveSeatsToSection(sectionId, layoutData);
            if (response.status === 200 || response.status === 201) {
                return true;
            }
            return false;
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
            const response = await getSeatsBySection(sectionId);
            // 💡 반드시 transformSeatListToRows를 거쳐서 active 필드를 생성해야 함
            const transformedData = transformSeatListToRows(response.data);

            console.log(
                "🔥 최종 변환된 데이터(active 필드 확인):",
                transformedData,
            );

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
};

const transformSeatListToRows = (seatList: any[]) => {
    if (!Array.isArray(seatList)) return {};
    const rows: SeatRows = {};
    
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