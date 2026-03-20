// src/apis/auth.js
import api from './axios';

/**
 * 로그인 API
 * @param {string} email - 이메일
 * @param {string} password - 비밀번호
 * @returns {Promise<object>}
 */
export const login = async (email, password) => {
    // Spring Security formLogin은 form-urlencoded 형식을 기대함
    const params = new URLSearchParams();
    params.append('email', email);
    params.append('password', password);

    const response = await api.post('/users/login', params, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
    });
    return response.data;
};

/**
 * 로그아웃 API
 * @returns {Promise<void>}
 */
export const logout = async () => {
    await api.post('/users/logout');
};

/**
 * 현재 사용자 정보 조회
 * @returns {Promise<object>}
 */
export const getCurrentUser = async () => {
    const response = await api.get('/users/me');
    return response.data;
};
