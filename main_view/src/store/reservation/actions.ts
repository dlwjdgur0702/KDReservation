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
};
