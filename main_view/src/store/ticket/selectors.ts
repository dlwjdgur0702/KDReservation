import { useTicketStore } from ".";


export const ticketSelectors = {
    useTickets: () => useTicketStore((state) => state.tickets),
    useLoading: () => useTicketStore((state) => state.loading),
    useError: () => useTicketStore((state) => state.error)
}