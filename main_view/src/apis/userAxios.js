import axios from "axios";

export const userApi = axios.create({
    baseURL: 'http://localhost:8080/api', // 백엔드 서버 주소 (필요시 수정)
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true, // 쿠키를 포함하여 요청
});