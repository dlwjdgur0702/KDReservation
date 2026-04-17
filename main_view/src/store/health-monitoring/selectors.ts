import { useHealthCheckStore } from ".";


export const healthSelectors = {
    useHealth: () => useHealthCheckStore((state) => state.health),
    useLoading: () => useHealthCheckStore((state) => state.loading),
    useError: () => useHealthCheckStore((state) => state.error),
}