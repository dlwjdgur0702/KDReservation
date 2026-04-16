import { getMyTickets } from "@/apis/ticket"
import { actionController } from "@/utils/actionCallbackUtil"
import { useTicketStore } from "."


export const ticketActions = {
    getMyTickets: async (reservationId: number) => {
        const { setTickets, setLoading, setError } = useTicketStore.getState()
        await actionController( async () => {
            const tickets = await getMyTickets(reservationId)
            setTickets(tickets)
        }, setLoading, setError)
    }
}







