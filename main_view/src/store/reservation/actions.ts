<<<<<<< HEAD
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

            const response: MyReservationResponse =
                await reservationApi.getMyReservations(params);

            setReservations(response.data);
            setNextCursor(response.nextCursor);
            setHasNext(response.hasNext);

        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "예약 내역을 불러오지 못했습니다.";
            setError(message);
            console.error("예약 내역 조회 실패:", err);
        } finally {
            setIsLoading(false);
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
=======
import { useReservationStore } from './index';
import type { ReservationFilters } from './types';
import { reservationApi } from '@/apis/reservation';

export const reservationActions = {
    fetchReservations: async () => {
        const { setLoading, setError, setReservations, setPagination, filters } = useReservationStore.getState();
        setLoading(true);
        setError(null);
        try {
            const response = await reservationApi.getAdminReservations(filters);
            console.log('API Response:', response); // 디버깅용
            
            // response 자체가 data를 포함하는지, 아니면 response.data인지 확인 필요
            const data = response.content ? response : response.data;
            
            setReservations(data.content);
            setPagination({
                totalElements: data.totalElements,
                totalPages: data.totalPages,
                currentPage: data.number,
                size: data.size,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : '예약 목록 조회에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    },
    setFilters: (newFilters: Partial<ReservationFilters>) => {
        useReservationStore.getState().setFilters(newFilters);
    },
    resetFilters: () => {
        useReservationStore.getState().resetFilters();
    },
    setSelectedReservation: (reservation: any) => {
        useReservationStore.getState().setSelectedReservation(reservation);
    }
>>>>>>> ljh
};
