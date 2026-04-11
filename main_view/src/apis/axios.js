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


export default api;
