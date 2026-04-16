import type { Ticket } from "../dto/Ticket";


export interface TicketState {
    tickets: Ticket[];
    loading: boolean;
    error: string | null;
}

export interface TicketStateWithActions extends TicketState {
    setTickets: (tickets: Ticket[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

export const initialState: TicketState = {
    tickets: [],
    loading: true,
    error: null,
}