
import api from "./axios";

export const adminLogin = async (params) => {
    try {
        const response = await api.post(`/admin/auth/login`, params);
    return response.data;
    } catch (e) {
        throw e.response.data
    }
    
};

export const sendMagicLink = async (email) => {
    const response = await api.post(
        `/admin/auth/send-magic-link`,
        {email, baseUrl: `${import.meta.env.VITE_APP_BASE_URL}/auth/magic-link`},
        {timeout: 30000} // 30초 타임아웃 (이메일 전송 고려)
    )
    return response.data
}

export const verifyMagicLink = async (token) => {
    const response = await api.post(`/admin/auth/verify-magic-link`, {token})
    return response.data
}

export const refreshAccessToken = async () => {
    const response = await api.post(`/admin/auth/refresh`)
    return response.data
}

export const getUserInfo = async () => {
    try {
        const response = await api.get(`/users/me`)
        return response.data
    } catch (e) {
        throw e.response.data
    }
}

// 유저

export const register = async (formData) => {
    const response = await api.post(`/users/register`, formData);
    return response.data;
} //User 회원가입 API

export const login = async (email, password) => {
    try {
        const formData = new FormData()
        formData.append("email", email)
        formData.append("password", password)
        const headers = {headers:{"Content-Type": "x-www-form-urlencoded"}}
        const response = await api.post(`/users/login`, formData, headers);
        return response.data;
    } catch (e) {
        throw e.response.data
    }
    
} //User 로그인 API

export const logout = async () => {
    const response = await api.post(`/users/logout`)
    return response.data
}
