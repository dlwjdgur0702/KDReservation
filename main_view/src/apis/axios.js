// src/apis/axios.js
import axios from 'axios';
// @ts-expect-error - .js file import
import { getTokenFromCookie, removeTokenFromCookie } from '@/utils/cookie.js';

export const url = 'http://localhost:5173'
// axios instance 생성
const api = axios.create({
    baseURL: 'http://localhost:8080/api', // 백엔드 서버 주소 (필요시 수정)
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true, // 쿠키를 포함하여 요청
});

// 요청 인터셉터 - 쿠키에서 토큰 읽기
api.interceptors.request.use(
    (config) => {
        const token = getTokenFromCookie();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 응답 인터셉터 - 에러 처리
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            // 인증 실패 처리 - 쿠키에서 토큰 삭제
            removeTokenFromCookie();
            window.location.href = '/admin/login';
        }
        return Promise.reject(error);
    }
);

export default api;
