import React, { useEffect, useState, useCallback } from "react";
import { reservationActions, reservationSelectors } from "@/store";
import ReservationCard from "@/components/user/reservation/ReservationCard";
import ReservationFilterTab from "@/components/user/reservation/ReservationFilterTab";
import InfiniteScrollContainer from "@/components/user/reservation/InfiniteScrollContainer";

const MyReservationPage = () => {
    // Store 상태
    const reservations = reservationSelectors.useReservations();
    const isLoading = reservationSelectors.useIsLoading();
    const isFetchingNextPage = reservationSelectors.useIsFetchingNextPage();
    const hasNext = reservationSelectors.useHasNext();
    const error = reservationSelectors.useError();
    const currentFilter = reservationSelectors.useCurrentFilter();

    // 로컬 상태: 활성 탭
    const [activeTab, setActiveTab] = useState("all");

    // 초기 로드
    useEffect(() => {
        console.log("[MyReservationPage] 컴포넌트 마운트, 초기 데이터 로드 시작");
        reservationActions.fetchMyReservations(null);
    }, []);

    // 상태 로깅
    useEffect(() => {
        console.log("[MyReservationPage] 상태 변경:", {
            reservationsLength: reservations.length,
            isLoading,
            isFetchingNextPage,
            hasNext,
            error,
            currentFilter,
            activeTab,
        });
    }, [reservations, isLoading, isFetchingNextPage, hasNext, error, currentFilter, activeTab]);

    // 필터 변경 핸들러
    const handleTabChange = useCallback((tabKey, statuses) => {
        setActiveTab(tabKey);
        reservationActions.fetchMyReservations(statuses);
    }, []);

    // 다음 페이지 로드 핸들러
    const handleLoadMore = useCallback(() => {
        reservationActions.fetchNextPage();
    }, []);

    // 빈 상태 렌더링
    if (!isLoading && reservations.length === 0) {
        return (
            <div className="p-6 min-h-screen bg-transparent">
                <ReservationFilterTab
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                />
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="text-gray-500 text-lg mb-2">
                        예약 내역이 없습니다
                    </div>
                    <div className="text-gray-600 text-sm">
                        경기를 예약하면 여기서 확인할 수 있습니다
                    </div>
                </div>
            </div>
        );
    }

    // 에러 상태 렌더링
    if (error && reservations.length === 0) {
        return (
            <div className="p-6 min-h-screen bg-transparent">
                <ReservationFilterTab
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                />
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="text-red-400 text-lg mb-4">
                        {error}
                    </div>
                    <button
                        onClick={() =>
                            reservationActions.fetchMyReservations(currentFilter)
                        }
                        className="px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary/80 transition-all"
                    >
                        다시 시도
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 min-h-screen bg-transparent">
            {/* 헤더 */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">내 예약 내역</h1>
                <p className="text-gray-400 mt-1">예매한 경기 티켓을 확인하세요</p>
            </div>

            {/* 필터 탭 */}
            <ReservationFilterTab
                activeTab={activeTab}
                onTabChange={handleTabChange}
            />

            {/* 초기 로딩 */}
            {isLoading && reservations.length === 0 && (
                <div className="flex justify-center items-center py-20">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <span className="ml-3 text-gray-400">
                        예약 내역을 불러오는 중입니다...
                    </span>
                </div>
            )}

            {/* 예약 리스트 */}
            {!isLoading || reservations.length > 0 ? (
                <InfiniteScrollContainer
                    hasNext={hasNext}
                    isLoading={isFetchingNextPage}
                    onLoadMore={handleLoadMore}
                >
                    <div className="flex flex-col gap-4">
                        {reservations.map((reservation) => (
                            <ReservationCard
                                key={reservation.id}
                                reservation={reservation}
                            />
                        ))}
                    </div>
                </InfiniteScrollContainer>
            ) : null}

            {/* 에러 메시지 (데이터가 있는 상태에서 추가 로딩 실패) */}
            {error && reservations.length > 0 && (
                <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center">
                    {error}
                </div>
            )}
        </div>
    );
};

export default MyReservationPage;
