import { checkHealth } from "@/apis/health-monitoring"
import { reservationApi } from "@/apis/reservation"
import { useHealthCheckStore } from "."
import { getUpcomingSchedules } from "@/apis/schedule"
import { getMyTeam } from "@/apis/team"

export const healthActions = {
    getDashBoardData: async () => {
        const { setHealth, setReservationTotalRevenue, setReservationCount, setUpcomingSchedules, setMyTeam, setLoading, setError } = useHealthCheckStore.getState()
        try {
            setLoading(true)
            setError(null)

            const health = await checkHealth()
            const count = await reservationApi.getReservationCountOnMonth()
            const revenue = await reservationApi.getTotalRevenueOnMonth()
            const schedules = await getUpcomingSchedules(4)
            const myTeam = await getMyTeam()
            setHealth(health)
            setReservationCount(count)
            setReservationTotalRevenue(revenue)
            setUpcomingSchedules(schedules)
            setMyTeam(myTeam)
        } catch (err) {
            const e = err instanceof Error ? err.message : "모니터링에 실패했습니다."
            setError(e)
        } finally {
            setLoading(false)
        }
    },
}