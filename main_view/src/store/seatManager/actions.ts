
import { useSeatManagerStore } from ".";
// @ts-expect-error - .js file import
import { saveSeatsToSection } from "../../apis/section";
// @ts-expect-error - .js file import
import { getLockedSeats } from "../../apis/seat";
// @ts-expect-error - .js file import
import { getSeatsBySection, createSeatsInRow as createSeatsInRowApi, updateSeatsInRow as updateSeatsInRowApi, deleteSeatsInRow as deleteSeatsInRowApi, getSeatWithViewpoints, addSeatViewpoints, removeSeatViewpoints, updateSeatType as updateSeatTypeApi, updateSeatsTypes, getSeatAsGrid, findBySectionIdAndRowName } from "../../apis/seat";
import type { SeatRows, NewSeatRows } from "./types";
import type { SeatType } from "../dto/Seat";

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
    },

    ///////////// New Functions /////////////
    createSeatsInRow: async (sectionId: number, seatCount: number) => {
        await seatManagerTryActionController(async () => {
            const row = await createSeatsInRowApi(sectionId, seatCount);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            // 기존 newRows에 새로운 결과를 append
            // API는 { rowName, seats } 형태의 SeatGridDTO를 반환
            setNewRows({ ...newRows, [row.rowName]: row.seats });
        });
    },
    updateSeatsInRow: async (sectionId: number, seatCount: number, rowName: string) => {
        await seatManagerTryActionController(async () => {
            const row = await updateSeatsInRowApi(sectionId, seatCount, rowName);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            // 특정 row만 업데이트
            // API는 { rowName, seats } 형태의 SeatGridDTO를 반환
            setNewRows({ ...newRows, [row.rowName]: row.seats });
        });
    },
    deleteSeatsInRow: async (sectionId: number, rowName: string) => {
        await seatManagerTryActionController(async () => {
            await deleteSeatsInRowApi(sectionId, rowName);
        });
    },
    getSeatAsGrid: async (sectionId: number) => {
        await seatManagerTryActionController(async () => {
            const seatGridDTOList = await getSeatAsGrid(sectionId);
            const { setNewRows } = useSeatManagerStore.getState();
            
            // List<SeatGridDTO>를 Record<string, Seat[]>로 변환
            const transformedRows = transformSeatGridDTOToNewRows(seatGridDTOList);
            setNewRows(transformedRows);
        });
    },
    getSeatsInGridWithLock: async (scheduleId: number, sectionId: number, userId: number) => {
        await seatManagerTryActionController(async () => {
            
            const seatGridDTOList = await getSeatAsGrid(sectionId);
            
            const locks = await getLockedSeats({
                scheduleId: scheduleId,
                sectionId: sectionId
            });
            
            const { setNewRows } = useSeatManagerStore.getState();

            // put DTO data into Rows
            const transformedRows = transformSeatGridDTOToNewRowsWithLock(seatGridDTOList, locks, userId);
            setNewRows(transformedRows);
        })
    },
    getSeatsInRow: async (sectionId: number, rowName: string) => {
        await seatManagerTryActionController(async () => {
            const row = await findBySectionIdAndRowName(sectionId, rowName);
            const { newRows, setNewRows } = useSeatManagerStore.getState();

            // 특정 rows만 업데이트
            // API는 List<Seat>를 직접 반환하므로 row 자체를 사용
            setNewRows({ ...newRows, [rowName]: row });
        });
    },
    updateSeatType: async (seatId: number, seatType: SeatType) => {
        await seatManagerTryActionController(async () => {
            const updatedRow = await updateSeatTypeApi(seatId, getNextType(seatType));
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            // API는 { rowName, seats } 형태의 SeatGridDTO를 반환
            setNewRows({ ...newRows, [updatedRow.rowName]: updatedRow.seats })
        });
    },
    updateSeatsTypes: async (sectionId: number, rowName: string, types: SeatType[]) => {
        await seatManagerTryActionController(async () => {
            const updatedRow = await updateSeatsTypes(sectionId, rowName, types);
            const { newRows, setNewRows } = useSeatManagerStore.getState();
            // API는 { rowName, seats } 형태의 SeatGridDTO를 반환
            setNewRows({ ...newRows, [rowName]: updatedRow.seats });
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

        const obstructedValue = seat.obstructed === true;

        // const isActualSeat =
        //     seat.seatNumber !== null &&
        //     seat.seatNumber !== undefined &&
        //     String(seat.seatNumber).trim() !== "";

        rows[rowName].push({
            ...seat,
            obstructed: obstructedValue,
            active: seat.seatNumber !== null
        });
    });
    return rows;
};

const getNextType = (currentType: SeatType): SeatType => {
    switch (currentType) {
        case 'regular':
            return 'aisle';
        case 'aisle':
            return 'pillar';
        case 'pillar':
            return 'entrance';
        case 'entrance':
            return 'regular';
        default:
            return 'regular';
    }
}

// List<SeatGridDTO>를 Record<string, Seat[]>로 변환
const transformSeatGridDTOToNewRows = (seatGridDTOList: any[]): NewSeatRows => {
    if (!Array.isArray(seatGridDTOList)) return {};
    const newRows: NewSeatRows = {};

    seatGridDTOList.forEach((gridDTO) => {
        const rowName = gridDTO.rowName;
        if (rowName && gridDTO.seats) {
            newRows[rowName] = gridDTO.seats;
        }
    });
    return newRows;
};

// List<SeatGridDTO>를 Record<string, Seat[]>로 변환하면서 잠긴 좌석 상태 적용 (불변성 유지)
// 현재 사용자의 잠금은 제외하고 다른 사용자의 잠금만 적용
const transformSeatGridDTOToNewRowsWithLock = (
    seatGridDTOList: any[],
    locks: any[],
    currentUserId: number
): NewSeatRows => {
    if (!Array.isArray(seatGridDTOList)) return {};
    
    const newRows: NewSeatRows = {};
    seatGridDTOList.forEach((gridDTO) => {
        const rowName = gridDTO.rowName;
        if (rowName && gridDTO.seats) {

            // 좌석 배열의 깊은 복사본 생성 후 잠금 상태 적용
            // 현재 사용자의 잠금은 제외
            newRows[rowName] = gridDTO.seats.map((seat: any) => {
                const lock = locks.find((l) => l.seatId === seat.id);
                const isLockedByOther = lock && lock.userId !== currentUserId;
                return isLockedByOther
                    ? { ...seat, status: 'locked' as const }
                    : seat;
            });
        }
    });
    return newRows;
};