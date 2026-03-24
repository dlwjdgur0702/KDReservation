// src/apis/axios.js
import axios from 'axios';
import { refreshAccessToken } from './auth';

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

// 응답 인터셉터 - 에러 처리
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      
        try {
          await refreshAccessToken();
          // 새 토큰으로 재요청
          return api(originalRequest);
        } catch {
          // refresh도 실패하면 로그인 페이지로
          window.location.href = '/admin/login';
        }
      
    }
    return Promise.reject(error);
  }
);

export default api;
