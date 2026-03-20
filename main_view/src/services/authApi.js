/**
 * Authentication API
 * 실제 백엔드 API 연동
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response 인터셉터 - 에러 처리
apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message = error.response?.data?.message || '요청에 실패했습니다.';
        console.error('[API Error]', message);
        throw new Error(message);
    }
);

/**
 * 이메일로 인증 코드 발송
 * POST /api/admin/auth/send-email-code
 */
export const sendEmailCode = async (email) => {
    return await apiClient.post('/api/admin/auth/send-email-code', { email });
};

/**
 * SMS로 인증 코드 발송
 * POST /api/admin/auth/send-sms-code
 */
export const sendSmsCode = async (phoneNumber) => {
    return await apiClient.post('/api/admin/auth/send-sms-code', { phoneNumber });
};

/**
 * 인증 코드 검증
 * POST /api/admin/auth/verify-code
 */
export const verifyCode = async (method, identifier, code) => {
    const payload = {
        method,
        code,
        ...(method === 'EMAIL' ? { email: identifier } : { phoneNumber: identifier }),
    };
    return await apiClient.post('/api/admin/auth/verify-code', payload);
};

/**
 * 관리자 로그인 (임시 토큰으로 JWT 발급)
 * POST /api/admin/auth/login
 */
export const login = async (tempToken) => {
    return await apiClient.post('/api/admin/auth/login', { tempToken });
};

/**
 * Mock API (개발용)
 * 실제 API 연동 전까지 사용 가능
 */
export const mockAuthApi = {
    sendEmailCode: async (_email) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('[Mock] Email verification sent');
        console.log('[Mock] Test code: 123456');
        return { success: true, message: '인증 코드를 이메일로 발송했습니다.' };
    },

    verifyEmailCode: async (_email, code) => {
        await new Promise(resolve => setTimeout(resolve, 800));
        if (code === '123456') {
            return { success: true, tempToken: 'temp_mock_token_12345' };
        }
        throw new Error('인증 코드가 올바르지 않습니다.');
    },

    sendSmsCode: async (_phone) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('[Mock] SMS verification sent');
        console.log('[Mock] Test code: 123456');
        return { success: true, message: '인증 코드를 SMS로 발송했습니다.' };
    },

    verifyPhoneCode: async (phone, code) => {
        await new Promise(resolve => setTimeout(resolve, 800));
        if (code === '123456') {
            return { success: true, tempToken: 'temp_mock_token_12345' };
        }
        throw new Error('인증 코드가 올바르지 않습니다.');
    },
};

export default {
    sendEmailCode,
    sendSmsCode,
    verifyCode,
    login,
    mockAuthApi,
};
