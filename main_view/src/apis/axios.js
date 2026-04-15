// src/apis/axios.js
import axios from 'axios';
import { useLoginStore } from '../store/login';

export const url = 'http://localhost:5173'
export const serverUrl = 'http://localhost:8080/api'

const api = axios.create({
    baseURL: serverUrl,
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// 요청 인터셉터
api.interceptors.request.use(
    (config) => {
        // console.log('[API Request]', config.method?.toUpperCase(), config.url, config.params);
        return config;
    },
    (error) => {
        // console.error('[API Request Error]', error);
        return Promise.reject(error);
    }
);

// 응답 인터셉터
api.interceptors.response.use(
    (response) => {
        // console.log('[API Response]', response.config.url, 'status:', response.status);
        // console.log('[API Response Data]', response.data);
        return response;
    },
    (error) => {
        // console.error('[API Error]', error.config?.url, 'status:', error.response?.status);
        // console.error('[API Error Data]', error.response?.data);
        // console.error('[API Error Message]', error.message);
        return Promise.reject(error);
    }
);

export default api;
