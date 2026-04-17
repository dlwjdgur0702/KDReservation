import { checkHealth } from "@/apis/health-monitoring"
import { useHealthCheckStore } from "."

export const healthActions = {
    getHealthData: async () => {
        const { setHealth, setLoading, setError } = useHealthCheckStore.getState()
        try {
            setLoading(true)
            setError(null)

            const health = await checkHealth()
            setHealth(health)
        } catch (err) {
            const e = err instanceof Error ? err.message : "모니터링에 실패했습니다."
            setError(e)
        } finally {
            setLoading(false)
        }
    }
}