import api from './axios.js';

export const getSeatsBySection = async (sectionId) => {
    const res = await api.get(`/seats/section/${sectionId}`)
    return res.data
}

export const getSeat = async (seatId) => {
    const res = await api.get(`/seats/${seatId}`)
    return res.data
}

