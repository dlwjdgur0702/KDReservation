import api from './axios.js';

export const getSeatsBySection = async (sectionId) => {
    const res = await api.get(`/seats/section/${sectionId}`)
    return res.data
}

export const getSeat = async (seatId) => {
    const res = await api.get(`/seats/${seatId}`)
    return res.data
}

export const lockSeat = async ({scheduleId, sectionId, seatId, userId}) => {
    const res = await api.post(`/seats/lock`, {scheduleId, sectionId, seatId, userId})
    return res.data
}

export const getLockedSeats = async ({ scheduleId, sectionId }) => {
    const res = await api.get(`/seats/lock/${scheduleId}/${sectionId}`)
    return res.data  // List<SeatLockDTO>
}

export const unlockSeat = async ({scheduleId, sectionId, seatId, userId}) => {
    const res = await api.delete(`/seats/lock`, { data: {scheduleId, sectionId, seatId, userId} })
    return res.data
}

export const unlockSeatsBatch = async (locks) => {
    const res = await api.delete(`/seats/lock/batch`, { data: locks })
    return res.data
}

