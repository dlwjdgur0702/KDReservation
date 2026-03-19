/**
 * Mock API for authentication
 * In production, replace with actual API calls
 */

export const mockAuthApi = {
    sendEmailCode: async (_email) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('[Mock] Email verification sent');
        console.log('[Mock] Test code: 123456');
        return { success: true };
    },

    verifyEmailCode: async (_email, code) => {
        await new Promise(resolve => setTimeout(resolve, 800));
        // Test code: 123456
        if (code === '123456') {
            return { success: true, token: 'mock-jwt-token' };
        }
        return { success: false, error: 'Invalid code' };
    },

    sendSmsCode: async (_phone) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('[Mock] SMS verification sent');
        console.log('[Mock] Test code: 123456');
        return { success: true };
    },

    verifyPhoneCode: async (phone, code) => {
        await new Promise(resolve => setTimeout(resolve, 800));
        // Test code: 123456
        if (code === '123456') {
            return { success: true, token: 'mock-jwt-token' };
        }
        return { success: false, error: 'Invalid code' };
    },
};
