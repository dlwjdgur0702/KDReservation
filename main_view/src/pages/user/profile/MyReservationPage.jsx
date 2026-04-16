import React, { useEffect, useState, useCallback } from "react";
import { reservationActions, reservationSelectors } from "@/store";
import ReservationCard from "@/components/user/reservation/ReservationCard";
import ReservationFilterTab from "@/components/user/reservation/ReservationFilterTab";
import InfiniteScrollContainer from "@/components/user/reservation/InfiniteScrollContainer";
import { useNavigate } from "react-router-dom";

const MyReservationPage = () => {
    // Store 상태
    const navigate = useNavigate()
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
        // console.log("[MyReservationPage] 컴포넌트 마운트, 초기 데이터 로드 시작");
        reservationActions.fetchMyReservations(null);
    }, []);

    // 상태 로깅
    // useEffect(() => {
        // console.log("[MyReservationPage] 상태 변경:", {
        //     reservationsLength: reservations.length,
        //     isLoading,
        //     isFetchingNextPage,
        //     hasNext,
        //     error,
        //     currentFilter,
        //     activeTab,
        // });
    // }, [reservations, isLoading, isFetchingNextPage, hasNext, error, currentFilter, activeTab]);

    // 필터 변경 핸들러
    const handleTabChange = useCallback((tabKey, statuses) => {
        setActiveTab(tabKey);
        reservationActions.fetchMyReservations(statuses);
    }, []);

    // 다음 페이지 로드 핸들러
    const handleLoadMore = useCallback(() => {
        reservationActions.fetchNextPage();
    }, []);

    const handleDetailPage = useCallback((reservation) => {
        navigate(`${reservation.id}`, { state : reservation })
    }, [])

    // 빈 상태 렌더링
    if (!isLoading && reservations.length === 0) {
        return (
            <div className="p-6 min-h-screen bg-transparent">
                {/* 헤더 */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-950">내 예약 내역</h1>
                    <p className="text-gray-400 mt-1">예매한 경기 티켓을 확인하세요</p>
                </div>

                {/* 필터 탭 */}
                <ReservationFilterTab
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                />

                {/* 빈 상태 */}
                <div className="flex flex-col items-center justify-center py-20 px-4">
                    <div className="w-20 h-20 mb-6 rounded-full bg-dark-surface/50 flex items-center justify-center">
                        <svg
                            className="w-10 h-10 text-gray-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                            />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-400 mb-2">
                        예약 내역이 없습니다
                    </h3>
                    <p className="text-gray-500 text-sm text-center max-w-xs">
                        경기를 예약하면 여기서 확인할 수 있습니다
                    </p>
                </div>
            </div>
        );
    }

    // 에러 상태 렌더링
    if (error && reservations.length === 0) {
        return (
            <div className="p-6 min-h-screen bg-transparent">
                {/* 헤더 */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-950">내 예약 내역</h1>
                    <p className="text-gray-400 mt-1">예매한 경기 티켓을 확인하세요</p>
                </div>

                {/* 필터 탭 */}
                <ReservationFilterTab
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                />

                {/* 에러 상태 */}
                <div className="flex flex-col items-center justify-center py-20 px-4">
                    <div className="w-20 h-20 mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
                        <svg
                            className="w-10 h-10 text-red-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-400 mb-2">
                        데이터를 불러오지 못했어요
                    </h3>
                    <p className="text-red-400 text-sm text-center max-w-xs mb-6">
                        {error}
                    </p>
                    <button
                        onClick={() =>
                            reservationActions.fetchMyReservations(currentFilter)
                        }
                        className="px-6 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/80 transition-all duration-200 cursor-pointer font-medium focus-visible:ring-2 focus-visible:ring-primary/50"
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
                <h1 className="text-2xl font-bold text-slate-950">내 예약 내역</h1>
                <p className="text-gray-400 mt-1">예매한 경기 티켓을 확인하세요</p>
            </div>

            {/* 필터 탭 */}
            <ReservationFilterTab
                activeTab={activeTab}
                onTabChange={handleTabChange}
            />

            {/* 초기 로딩 */}
            {isLoading && reservations.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <span className="text-gray-400">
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
                                onClick={handleDetailPage}
                            />
                        ))}
                    </div>
                </InfiniteScrollContainer>
            ) : null}

            {/* 에러 메시지 (데이터가 있는 상태에서 추가 로딩 실패) */}
            {error && reservations.length > 0 && (
                <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center flex items-center justify-center gap-2">
                    <svg
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
};

export default MyReservationPage;
