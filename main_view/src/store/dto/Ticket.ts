

export interface Ticket {
    id: string;
    scheduleSeatId: number;
    verifyToken: string;
    sectionName: string;
    rowName: string;
    seatNumber: number;
    price: number;
    createdAt: string;
}