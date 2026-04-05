import api from './axios.js';

////////////////////////////////////
///////        좌석           ///////
////////////////////////////////////
export const getSeatsBySection = async (sectionId) => {
    const res = await api.get(`/seats/section/${sectionId}`)
    return res.data
}

export const getSeat = async (seatId) => {
    const res = await api.get(`/seats/${seatId}`)
    return res.data
}

export const createSeatsInRow = async (sectionId, seatCount) => {
    const res = await api.post(`/seats/section/${sectionId}/count/${seatCount}`)
    return res.data
}

export const updateSeatsInRow = async (sectionId, seatCount, rowName) => {
    const res = await api.put(`/seats/section/${sectionId}/count/${seatCount}`, null, { params: {rowName}})
    return res.data
}

export const deleteSeatsInRow = async (sectionId, rowName) => {
    const res = await api.delete(`/seats/section/${sectionId}`, { params: {rowName}})
    return res.data
}

export const getSeatAsGrid = async (sectionId) => {
    const res = await api.get(`/seats/section/${sectionId}/grid`)
    return res.data
}

export const findBySectionIdAndRowName = async (sectionId, rowName) => {
    const res = await api.get(`/seats/section/${sectionId}/row/${rowName}`)
    return res.data
}

////////////////////////////////////
///////     좌석 타입 변경      ///////
////////////////////////////////////
export const updateSeatType = async (seatId, type) => {
    const res = await api.put(`/seats/${seatId}`, null, { params: { type }})
    return res.data
}

export const updateSeatsTypes = async (sectionId, rowName, types) => {
    const res = await api.put(`/seats/section/${sectionId}/rows/${rowName}`, null, { params: { types }})
    return res.data
}


////////////////////////////////////
///////       좌석 사진        ///////
////////////////////////////////////

export const getSeatWithViewpoints = async (seatId) => {
    const res = await api.get(`/seats/${seatId}/viewpoints`)
    return res.data
}
// 
export const addSeatViewpoints = async (seatId, files) => {
    const formData = new FormData()
    files.forEach(element => {
        formData.append('files', element)
    });
    const headers = {'Content-Type': 'multipart/form-data'}


    const res = await api.post(`/seats/${seatId}/viewpoints`, formData, { headers })
    return res.data
}

export const removeSeatViewpoints = async (seatId, viewpointIds) => {
    const res = await api.delete(`/seats/${seatId}/viewpoints`, { params: { id: viewpointIds }})
    return res.data
}



////////////////////////////////////
///////        좌석 락         ///////
////////////////////////////////////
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

