import { create } from "zustand";
import type { NewSeatRows, SeatManagerActions, SeatManagerState } from "./types";
import { devtools } from "zustand/middleware";
import type { Seat, SeatStatus } from "../dto/Seat";

export type SeatManagerStore = SeatManagerState & SeatManagerActions;

const initialState: SeatManagerState = {
    adminMode: 'layout',

    loading: false,
    error: null,

    // new state
    newRows: {},
    splitView: 'initial',
    currentViewpoints: [],
    reservedSeats: new Set(),
};

export const useSeatManagerStore = create<SeatManagerStore>()(
    devtools(
        (set, get) => ({
            ...initialState,
            // setCurrentType: (type: SeatType) => set({ currentType: type }),
            setAdminMode: (adminMode) => set({ adminMode }),
            setLoading: (loading) => set({ loading }),
            setError: (error) => set({ error }),
            reset: () => set(initialState),

            
            ////////// New Functions //////////////
            setNewRows: (newRows) => set({ newRows }),
            setSplitView: (splitView) => set({ splitView }),
            setSelectSeat: (seat: Seat) => {
                const { newRows } = get();
                const newSeats = handleSeatStatus(newRows, seat, 'selected')
                set({ newRows: { ...newRows, [seat.rowName]: newSeats }})
            },
            setLockSeat: (seat: Seat) => {
                const { newRows } = get();
                const newSeats = handleSeatStatus(newRows, seat, 'locked')
                set({ newRows: { ...newRows, [seat.rowName]: newSeats }})
            },
            setAvailableSeat: (seat: Seat) => {
                const { newRows } = get();
                const newSeats = handleSeatStatus(newRows, seat, 'available')
                set({ newRows: { ...newRows, [seat.rowName]: newSeats }})
            },
            setAvailableSeats: (seatIds: Set<number>) => {
                const { newRows } = get()
                const updatedRows: NewSeatRows = {}

                Object.entries(newRows).forEach(([rowName, seats]) => {
                    updatedRows[rowName] = seats.map((seat) =>
                        seatIds.has(seat.id)
                            ? { ...seat, status: 'available' as SeatStatus }
                            : seat
                    )
                })

                set({ newRows: updatedRows })
            },
            setLockSeats: (seatIds: Set<number>) => {
                const { newRows } = get()
                const updatedRows: NewSeatRows = {}

                Object.entries(newRows).forEach(([rowName, seats]) => {
                    updatedRows[rowName] = seats.map((seat) =>
                        seatIds.has(seat.id)
                            ? { ...seat, status: 'locked' as SeatStatus }
                            : seat
                    )
                })

                set({ newRows: updatedRows })
            },
            setReservedSeats: (seatIds) => {
                const { newRows } = get()
                
                const updatedRows = handleSeatsStatus(newRows, seatIds, 'reserved')
                set({ newRows: updatedRows, reservedSeats: seatIds })
                // const updatedRows: NewSeatRows = {}

                // Object.entries(newRows).forEach(([rowName, seats]) => {
                //     updatedRows[rowName] = seats.map((seat) =>
                //         seatIds.has(seat.id)
                //             ? { ...seat, status: 'reserved' as SeatStatus }
                //             : seat
                //     )
                // })
            },
            setCurrentViewpoints: (currentViewpoints) => set({ currentViewpoints }),
            removeViewpoint: (viewpointId) => {
                const { currentViewpoints } = get()
                const updated = currentViewpoints.filter(vp => vp.id !== viewpointId)
                set({ currentViewpoints: updated })
            },
            resetViewpoints: () => set({ currentViewpoints: [] }),
        }),
        { name: "SeatStore" },
    ),
);

const handleSeatStatus = (rows: NewSeatRows, seat: Seat, status: SeatStatus) : Seat[] => {
    if (!rows[seat.rowName]) return []

    const newSeats = rows[seat.rowName]

    // 같은 rowName과 colX 숫자와 seats 개수를 비교하여 현재 index 안에 존재하는 지 확인합니다.
    

    // 행의 좌석 개수가 colX 숫자가 크다면 적용하지 않습니다.
    if (seat.colX > newSeats.length) {
        return newSeats
    }

    const index = seat.colX - 1
    newSeats[index].status = status
    return newSeats
}

const handleSeatsStatus = (rows: NewSeatRows, seatIds: Set<number>, status: SeatStatus) : NewSeatRows => {
    const updatedRows: NewSeatRows = {}

    Object.entries(rows).forEach(([rowName, seats]) => {
        updatedRows[rowName] = seats.map((seat) =>
            seatIds.has(seat.id)
                ? { ...seat, status: status }
                : seat
        )
    })

    return updatedRows
}