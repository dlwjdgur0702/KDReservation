import {
    scheduleSelectors,
    seatSectionSelectors,
    seatManagerSelectors,
    loginSelectors,
    scheduleActions,
    seatSectionActions,
    useSeatSectionStore,
    useSeatManagerStore,
} from "@/store";
import { seatLockService } from "@/services/websocket/seatLockService";
import { getLockedSeats, unlockSeat, unlockSeatsBatch } from "@/apis/seat";
import { scheduleSeatApi } from "@/apis/scheduleSeat";
import { useEffect, useRef, useState, useCallback } from "react";
import { toast } from "react-toastify";
import { reservationApi } from "@/apis/reservation";
import { useNavigate } from "react-router-dom";

export const useSeat = (scheduleId) => {
    //////////////////////
    /////  Variable  /////
    //////////////////////
    const schedule = scheduleSelectors.useCurrentSchedule();
    const section = seatSectionSelectors.useSection();
    const user = loginSelectors.useUser();
    const splitView = seatManagerSelectors.useSplitView();
    const {
        setLockSeats,
        setSelectSeat,
        setAvailableSeat,
        setSplitView,
        reset,
    } = useSeatManagerStore.getState();

    ///////////////////////
    /// Loading & Error ///
    ///////////////////////
    const scheduleLoading = scheduleSelectors.useLoading();
    const scheduleError = scheduleSelectors.useError();

    const loading = scheduleLoading;
    const error = scheduleError;

    // 이미 설정한 schedule ID 추적 (무한 루프 방지)
    const lastScheduleIdRef = useRef(null);

    // WebSocket 연결 상태
    const [wsConnected, setWsConnected] = useState(false);

    // router handler
    const navigate = useNavigate()

    // 초기 데이터 로딩
    useEffect(() => {
        console.log("[SelectSeatPage] useEffect triggered", {
            scheduleId,
            schedule,
        });
        if (scheduleId) {
            const id = Number(scheduleId);

            // 스케줄 데이터 로드
            if (!schedule || schedule.id !== id) {
                console.log("[SelectSeatPage] Fetching schedule:", scheduleId);
                scheduleActions.fetchSchedule(scheduleId);
            }

            // WebSocket 연결
            seatLockService.connect(id);
        }

        // WebSocket 연결 상태 리스너 등록
        const unsubscribe = seatLockService.onConnectionStateChange(
            (connected) => {
                setWsConnected(connected);
                if (!connected) {
                    toast.warning(
                        "실시간 연결이 끊어졌습니다. 좌석 정보가 최신이 아닐 수 있습니다.",
                    );
                }
            },
        );

        const handleBeforeUnload = async () => {
            const rows = useSeatManagerStore.getState().newRows;
            const selectedSeats = Object.values(rows)
                .flat()
                .filter((seat) => seat.status === "selected");

            if (
                selectedSeats &&
                selectedSeats.length > 0 &&
                user?.id &&
                scheduleId &&
                section
            ) {
                const locks = selectedSeats.map((seat) => ({
                    scheduleId: Number(scheduleId),
                    sectionId: section.id,
                    seatId: seat.id,
                    userId: user.id,
                }));

                try {
                    // 동기식으로 처리하기 위해 sendBeacon 사용 가능
                    // 하지만 DELETE 요청은 sendBeacon으로 처리 불가하므로 fetch with keepalive
                    await unlockSeatsBatch(locks);
                } catch (error) {
                    console.error("페이지 이탈 시 좌석 락 해제 실패:", error);
                }
            }
        };

        // 컴포넌트 언마운트 시 정리
        return () => {
            console.log("[SelectSeatPage] Cleanup");
            unsubscribe();
            seatLockService.disconnect();
            handleBeforeUnload();
            reset();
            lastScheduleIdRef.current = null;
        };
    }, [scheduleId]);

    // 주기적 상태 조회 (30초 간격)
    useEffect(() => {
        if (!section || !scheduleId) return;

        const intervalId = setInterval(async () => {
            try {
                const response = await scheduleSeatApi.getSeatsStatus(
                    Number(scheduleId),
                    section.id
                );

                // reserved 상태 좌석 필터링
                const reservedSeatIds = response
                    .filter(seat => seat.status === 'sold')
                    .map(seat => seat.seatId);

                // store 업데이트
                const { setReservedSeats } = useSeatManagerStore.getState();
                setReservedSeats(new Set(reservedSeatIds));

                console.log('[Polling] Updated reserved seats:', reservedSeatIds);
            } catch (error) {
                console.error('[Polling] Failed to fetch seat status:', error);
            }
        }, 30000);  // 30초 간격

        return () => clearInterval(intervalId);
    }, [scheduleId, section?.id]);

    // 스케줄이 로드된 후 store 업데이트 (같은 ID면 다시 설정하지 않음)
    useEffect(() => {
        if (schedule && schedule.id === Number(scheduleId)) {
            // 같은 schedule ID면 다시 설정하지 않음 (무한 루프 방지)
            if (lastScheduleIdRef.current !== schedule.id) {
                scheduleActions.fetchSchedule(scheduleId).then(() => {
                    lastScheduleIdRef.current = schedule.id;
                });
            }
        }
    }, [schedule?.id, scheduleId]);

    // 섹션 선택 핸들러
    const handleSectionSelect = useCallback(
        async (selectedSection) => {
            // 이전 섹션의 선택한 좌석 락 해제
            const rows = useSeatManagerStore.getState().newRows;
            const selectedSeats = Object.values(rows)
                .flat()
                .filter((seat) => seat.status === "selected");
            const previousSection = useSeatSectionStore.getState().section;

            if (
                selectedSeats &&
                selectedSeats.length > 0 &&
                user?.id &&
                scheduleId &&
                previousSection
            ) {
                try {
                    const locks = selectedSeats.map((seat) => ({
                        scheduleId: Number(scheduleId),
                        sectionId: previousSection.id,
                        seatId: seat.id,
                        userId: user.id,
                    }));
                    await unlockSeatsBatch(locks);
                    // 선택한 좌석 초기화

                    // Deprecated :
                    // currentState.clearSelectedSeats();
                } catch (error) {
                    console.error("이전 섹션 좌석 락 해제 실패:", error);
                }
            }

            seatSectionActions.fetchById(Number(selectedSection.id));
            setSplitView("split");

            // 해당 섹션에 대한 WebSocket 구독
            seatLockService.subscribeSection(selectedSection.id);

            // 최신 상태 조회
            try {
                const response = await scheduleSeatApi.getSeatsStatus(
                    Number(scheduleId),
                    selectedSection.id
                );

                const reservedSeatIds = response
                    .filter(seat => seat.status === 'sold')
                    .map(seat => seat.seatId);

                const { setReservedSeats } = useSeatManagerStore.getState();
                setReservedSeats(new Set(reservedSeatIds));
            } catch (error) {
                console.error('Failed to fetch initial seat status:', error);
            }

            // 잠긴 좌석 정보 가져오기
            try {
                const locks = await getLockedSeats({
                    scheduleId: Number(scheduleId),
                    sectionId: selectedSection.id,
                });
                console.log("잠긴 좌석 정보:", locks);

                // 다른 사용자가 잠근 좌석만 필터링
                const otherUserLockIds = locks
                    .filter((lock) => lock.userId !== user?.id)
                    .map((lock) => lock.seatId);
                console.log("다른 사용자가 잠근 좌석 ID:", otherUserLockIds);

                // deprecated
                // setLockedSeats(otherUserLockIds);
                setLockSeats(new Set(otherUserLockIds));
            } catch (error) {
                console.error("Failed to fetch locked seats:", error);
                toast.error("잠긴 좌석 정보를 불러오지 못했습니다.");
            }
        },
        [scheduleId, user],
    );

    // 좌석 토글 핸들러
    const handleSeatToggle = useCallback(
        async (seat) => {
            const currentUserId = user?.id;
            if (!currentUserId || !scheduleId) {
                console.error("User or schedule not found");
                return;
            }

            // 현재 선택 상태 확인
            const isCurrentlySelected = seat.status === "selected";

            if (isCurrentlySelected) {
                // 선택 해제 - 락 해제 API 호출
                try {
                    await unlockSeat({
                        scheduleId: Number(scheduleId),
                        sectionId: section.id,
                        seatId: seat.id,
                        userId: currentUserId,
                    });
                    setAvailableSeat(seat);
                    // deprecated
                    // toggleSeat(seat);
                } catch (error) {
                    console.error("좌석 락 해제 실패:", error);
                    toast.error(
                        "좌석 선택 해제에 실패했습니다. 다시 시도해주세요.",
                    );
                }
            } else {
                // 선택 (락 요청)
                if (!section) {
                    console.error("섹션을 먼저 선택해주세요.");
                    toast.error("섹션을 먼저 선택해주세요.");
                    return;
                }
                try {
                    const result = await seatLockService.lockSeat(
                        seat,
                        Number(scheduleId),
                        section.id,
                        currentUserId,
                    );
                    if (result.success) {
                        setSelectSeat(seat);
                        // deprecated
                        // toggleSeat(seat);
                    } else {
                        console.error(
                            "좌석이 다른 사용자에 의해 잠겨 있습니다.",
                        );
                        toast.error("이미 다른 사용자가 선택한 좌석입니다.");
                    }
                } catch (error) {
                    console.error("좌석 락 실패:", error);
                    toast.error("좌석 선택에 실패했습니다. 다시 시도해주세요.");
                }
            }
        },
        [user, scheduleId, section],
    );

    // TODO: 좌석 선택 후 검증 및 페이지 이동 구현
    const onClickCompletedSelection = useCallback(async () => {
        const selectedSeats = Object.values(useSeatManagerStore.getState().newRows)
            .flat()
            .filter((seat) => seat.status === "selected");

        if (selectedSeats.length === 0) {
            toast.error("좌석을 선택해주세요.");
            return;
        }

        try {
            // 예약 생성 API 호출
            const reservation = await reservationApi.createReservation({
                scheduleId: Number(scheduleId),
                seatIds: selectedSeats.map((s) => s.id),
                sectionId: section?.id,
                userId: user.id,
            });

            console.log("[SelectSeatPage] Navigating with User:", user); // 이동 시 데이터 로그

            // 예약 정보를 가지고 PaymentPage로 이동
            navigate("/tickets/payment", {
                state: {
                    selectedSeats,
                    scheduleId,
                    selectedSection: section,
                    user, // 반드시 user 객체 전달
                    reservation,
                },
            });
        } catch (error) {
            console.error("예약 생성 실패:", error);
            const errorMessage = error.response?.data?.message;

            if (error.response?.status === 409) {
                toast.error(
                    "이미 선점되었거나 예매 완료된 좌석이 포함되어 있습니다. 다시 확인해주세요.",
                );
            } else if (
                error.response?.status === 400 &&
                errorMessage?.includes("limit")
            ) {
                toast.error("1인당 최대 예매 가능 수량(4매)을 초과하였습니다.");
            } else {
                toast.error(
                    errorMessage ||
                        "예약 생성에 실패했습니다. 좌석 상태를 다시 확인해주세요.",
                );
            }
        }
    }, [scheduleId, section, user]);

    return {
        handleSeatToggle,
        handleSectionSelect,
        onClickCompletedSelection,
        loading,
        error,
        wsConnected,
        splitView,
        schedule,
    };
};
