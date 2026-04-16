import api, { serverUrl } from "./axios";


export const getMyTickets = async (reservationId) => {
    const response = await api.get(`/tickets/reservation/${reservationId}`);
    return response.data;
};

export const getQRCode = (ticketId) => `${serverUrl}/tickets/qr/${ticketId}` 
// export const getQRCode = async (ticketId) => {
//     const response = await api.get(`/tickets/qr`, {
//         params: { ticketId },
//         // responseType: 'blob',
//     });
//     return response.data;
// };
