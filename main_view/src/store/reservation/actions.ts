// main_view/src/store/reservation/actions.ts
import { reservationApi } from "../../apis/reservation";
import { useReservationStore } from "./index";
import type { MyReservationResponse, ReservationStatus } from "./types";

interface GetMyReservationsParams {
    cursor?: string;
    statuses?: string;
}

export const reservationActions = {
    /**
     * 첫 페이지 로드 (필터 변경 시 호출)
     */
    fetchMyReservations: async (statuses?: ReservationStatus[] | null) => {
        console.log("[fetchMyReservations] 시작, statuses:", statuses);
        const {
            setReservations,
            setNextCursor,
            setHasNext,
            setIsLoading,
            setError,
            setCurrentFilter,
            reset,
        } = useReservationStore.getState();

        try {
            reset();
            setCurrentFilter(statuses || null);
            setIsLoading(true);
            setError(null);

            const params: GetMyReservationsParams = {};
            if (statuses && statuses.length > 0) {
                params.statuses = statuses.join(",");
            }

            console.log("[fetchMyReservations] API 호출 params:", params);
            const response: MyReservationResponse =
                await reservationApi.getMyReservations(params);

            console.log("[fetchMyReservations] API 응답:", response);
            console.log("[fetchMyReservations] 예약 데이터 수:", response.data?.length);
            console.log("[fetchMyReservations] nextCursor:", response.nextCursor);
            console.log("[fetchMyReservations] hasNext:", response.hasNext);

            setReservations(response.data);
            setNextCursor(response.nextCursor);
            setHasNext(response.hasNext);

            console.log("[fetchMyReservations] Store 상태 업데이트 완료");
        } catch (err) {
            console.error("[fetchMyReservations] 에러 발생:", err);
            console.error("[fetchMyReservations] 에러 상세:", JSON.stringify(err, null, 2));
            const message =
                err instanceof Error
                    ? err.message
                    : "예약 내역을 불러오지 못했습니다.";
            setError(message);
            console.error("예약 내역 조회 실패:", err);
        } finally {
            setIsLoading(false);
            console.log("[fetchMyReservations] 로딩 상태 false로 설정");
        }
    },

    /**
     * 다음 페이지 로드 (무한 스크롤)
     */
    fetchNextPage: async () => {
        const {
            nextCursor,
            hasNext,
            isFetchingNextPage,
            appendReservations,
            setNextCursor,
            setHasNext,
            setIsFetchingNextPage,
            setError,
            currentFilter,
        } = useReservationStore.getState();

        // 이미 로딩 중이거나 더 불러올 데이터가 없으면 중단
        if (!hasNext || !nextCursor || isFetchingNextPage) {
            return;
        }

        try {
            setIsFetchingNextPage(true);
            setError(null);

            const params: GetMyReservationsParams = {
                cursor: nextCursor,
            };
            if (currentFilter && currentFilter.length > 0) {
                params.statuses = currentFilter.join(",");
            }

            const response: MyReservationResponse =
                await reservationApi.getMyReservations(params);

            appendReservations(response.data);
            setNextCursor(response.nextCursor);
            setHasNext(response.hasNext);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "추가 예약 내역을 불러오지 못했습니다.";
            setError(message);
            console.error("다음 페이지 조회 실패:", err);
        } finally {
            setIsFetchingNextPage(false);
        }
    },
};
