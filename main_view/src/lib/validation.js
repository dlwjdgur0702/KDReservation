/**
 * Validation utilities for authentication forms
 */

/**
 * Validates email format
 * @param {string} email - Email address to validate
 * @returns {string|null} Error message or null if valid
 */
export const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || email.trim() === '') {
        return '이메일을 입력해주세요.';
    }
    if (!emailRegex.test(email)) {
        return '올바른 이메일 형식이 아닙니다.';
    }
    return null;
};

/**
 * Validates Korean phone number format
 * Accepts: 010-1234-5678, 01012345678, 01X-XXX-XXXX
 * @param {string} phone - Phone number to validate
 * @returns {string|null} Error message or null if valid
 */
export const validatePhone = (phone) => {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, '');

    if (!phone || phone.trim() === '') {
        return '휴대폰 번호를 입력해주세요.';
    }

    // Korean mobile numbers: 010, 011, 016, 017, 018, 019 followed by 7-8 digits
    const phoneRegex = /^01(0|1|6|7|8|9)-?\d{3,4}-?\d{4}$/;
    if (!phoneRegex.test(phone)) {
        return '올바른 휴대폰 번호가 아닙니다.';
    }

    // Check total digit count (should be 10 or 11 for Korean mobile)
    if (digitsOnly.length < 10 || digitsOnly.length > 11) {
        return '올바른 휴대폰 번호가 아닙니다.';
    }

    return null;
};

/**
 * Validates authentication code (6 digits)
 * @param {string} code - Authentication code to validate
 * @returns {string|null} Error message or null if valid
 */
export const verifyAuthCode = (code) => {
    const codeRegex = /^\d{6}$/;

    if (!code || code.trim() === '') {
        return '인증 코드를 입력해주세요.';
    }

    if (!codeRegex.test(code)) {
        return '6자리 숫자로 입력해주세요.';
    }

    return null;
};

/**
 * Formats phone number for display
 * @param {string} phone - Phone number to format
 * @returns {string} Formatted phone number (e.g., 010-1234-5678)
 */
export const formatPhoneNumber = (phone) => {
    const digitsOnly = phone.replace(/\D/g, '');

    if (digitsOnly.length === 10) {
        // 01X-XXX-XXXX
        return digitsOnly.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    } else if (digitsOnly.length === 11) {
        // 01X-XXXX-XXXX
        return digitsOnly.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
    }

    return phone;
};
