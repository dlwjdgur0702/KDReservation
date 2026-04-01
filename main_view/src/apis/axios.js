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


export default api;
