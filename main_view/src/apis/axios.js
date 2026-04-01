// src/apis/axios.js
import axios from 'axios';
import { refreshAccessToken } from './auth';
import { useLoginStore } from '../store/login';
import { loginActions } from '../store';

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
  (response) => response, //성공하면 그대로 반환
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      loginActions.refreshToken()

      // 스토어 상태 확인
      // const isRefreshing = useLoginStore.getState().isRefreshingToken;

      // if (!isRefreshing) {
      //   // 첫 번째 401: 리프레시 시작
      //   try {
      //     useLoginStore.getState().setRefreshingToken(true);

      //     const response = await refreshAccessToken();
      //     const newToken = response.data.accessToken || response.data;

      //     // 큐에 있는 요청 처리
      //     useLoginStore.getState().processPendingRequests(newToken);
      //     useLoginStore.getState().setRefreshingToken(false);

      //     // 원래 요청 재시도
          return api(originalRequest);
      //   } catch (refreshError) {
      //     // 리프레시 실패: 큐 정리 및 로그인 페이지로 리다이렉트
      //     useLoginStore.getState().clearPendingRequests();
      //     useLoginStore.getState().setRefreshingToken(false);
      //     // window.location.href = '/login';
      //     return Promise.reject(refreshError);
      //   }
      // } else {
      //   // 리프레시 진행 중: 큐에 대기
      //   return new Promise((resolve) => {
      //     useLoginStore.getState().addPendingRequest((_token) => {
      //       // 새 토큰으로 요청 재시도
      //       resolve(api(originalRequest));
      //     });
      //   });
      // }
    }

    return Promise.reject(error);
  }
);

export default api;
