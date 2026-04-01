// src/apis/axios.js
import axios from 'axios';
import { useLoginStore } from '../store/login';

export const url = 'http://localhost:5173'

const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// 응답 인터셉터 - 백엔드 자동 갱신 후 401 시 로그인 페이지로
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { isAdmin } = useLoginStore.getState();

    if (error.response?.status === 401) {
      // 백엔드에서 갱신 실패 → 로그인 페이지로
      if (isAdmin) {
        window.location.href = '/admin/login';
      } else {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
