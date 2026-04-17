import api from "./axios"


export const checkHealth = async () => {
    const res = await api.get("/admin/dash/health")
    return res.data
}