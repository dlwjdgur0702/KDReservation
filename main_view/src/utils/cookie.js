// src/utils/cookie.js
import { Cookies } from 'react-cookie';

const cookies = new Cookies();

/**
 * 쿠키 기본 옵션
 */
const getDefaultOptions = () => ({
  path: '/',
  sameSite: 'strict',
  secure: import.meta.env.PROD || process.env.NODE_ENV === 'production',
});

/**
 * 쿠키 설정
 * @param {string} name - 쿠키 이름
 * @param {string|object} value - 쿠키 값 (객체는 자동으로 JSON 문자열로 변환)
 * @param {object} options - 쿠키 옵션
 * @param {number} options.maxAge - 쿠키 유효기간 (초)
 * @param {Date} options.expires - 만료 날짜
 * @param {string} options.path - 쿠키 경로 (기본값: '/')
 * @param {string} options.domain - 쿠키 도메인
 * @param {boolean} options.secure - HTTPS 전용 여부
 * @param {string} options.sameSite - SameSite 속성 ('strict', 'lax', 'none')
 */
export const setCookie = (name, value, options = {}) => {
  const mergedOptions = { ...getDefaultOptions(), ...options };

  // 객체인 경우 JSON 문자열로 변환
  const cookieValue = typeof value === 'object' ? JSON.stringify(value) : value;

  cookies.set(name, cookieValue, mergedOptions);
};

/**
 * 쿠키 가져오기
 * @param {string} name - 쿠키 이름
 * @returns {string|object|null} 쿠키 값 (JSON 문자열인 경우 객체로 변환)
 */
export const getCookie = (name) => {
  const value = cookies.get(name);

  if (!value) return null;

  // JSON 문자열인 경우 객체로 변환 시도
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  return value;
};

/**
 * 쿠키 삭제
 * @param {string} name - 쿠키 이름
 * @param {object} options - 쿠키 옵션 (path, domain 등 삭제 시 필요한 옵션)
 */
export const removeCookie = (name, options = {}) => {
  const mergedOptions = { ...getDefaultOptions(), ...options };
  cookies.remove(name, mergedOptions);
};

/**
 * 모든 쿠키 가져오기
 * @returns {object} 모든 쿠키 객체
 */
export const getAllCookies = () => {
  return cookies.getAll();
};

/**
 * 모든 쿠키 삭제
 */
export const clearAllCookies = () => {
  const allCookies = cookies.getAll();
  const defaultOptions = getDefaultOptions();

  Object.keys(allCookies).forEach((name) => {
    cookies.remove(name, defaultOptions);
  });
};

// ============================================================
// 토큰 관련 편의 함수 (기존 코드 호환용)
// ============================================================

const TOKEN_COOKIE_NAME = 'access_token';

/**
 * 토큰을 쿠키에 저장
 * @param {string} token - JWT 토큰
 * @param {number} maxAge - 쿠키 유효기간 (초), 기본값 7일
 */
export const setTokenInCookie = (token, maxAge = 7 * 24 * 60 * 60) => {
  setCookie(TOKEN_COOKIE_NAME, token, { maxAge });
};

/**
 * 쿠키에서 토큰 읽기
 * @returns {string | null}
 */
export const getTokenFromCookie = () => {
  return getCookie(TOKEN_COOKIE_NAME);
};

/**
 * 쿠키에서 토큰 삭제
 */
export const removeTokenFromCookie = () => {
  removeCookie(TOKEN_COOKIE_NAME);
};

// ============================================================
// 리프레시 토큰 관련 편의 함수
// ============================================================

const REFRESH_TOKEN_ID_COOKIE_NAME = 'refresh_token_id';

/**
 * 리프레시 토큰을 쿠키에 저장
 * @param {string} refreshToken - 리프레시 토큰
 * @param {number} maxAge - 쿠키 유효기간 (초), 기본값 30일
 */
export const setRefreshTokenInCookie = (refreshToken, maxAge = 30 * 24 * 60 * 60) => {
  setCookie(REFRESH_TOKEN_ID_COOKIE_NAME, refreshToken, { maxAge });
};

/**
 * 쿠키에서 리프레시 토큰 읽기
 * @returns {string | null}
 */
export const getRefreshTokenFromCookie = () => {
  return getCookie(REFRESH_TOKEN_ID_COOKIE_NAME);
};

/**
 * 쿠키에서 리프레시 토큰 삭제
 */
export const removeRefreshTokenFromCookie = () => {
  removeCookie(REFRESH_TOKEN_ID_COOKIE_NAME);
};

// ============================================================
// 사용자 정보 관련 편의 함수
// ============================================================

const USER_INFO_COOKIE_NAME = 'userInfo';

/**
 * 사용자 정보를 쿠키에 저장
 * @param {object} userInfo - 사용자 정보 객체
 * @param {number} maxAge - 쿠키 유효기간 (초), 기본값 7일
 */
export const setUserInfoInCookie = (userInfo, maxAge = 7 * 24 * 60 * 60) => {
  setCookie(USER_INFO_COOKIE_NAME, userInfo, { maxAge });
};

/**
 * Base64 문자열 디코딩 (UTF-8 지원)
 * @param {string} encoded - Base64로 인코딩된 문자열
 * @returns {string} 디코딩된 문자열
 */
const decodeBase64 = (encoded) => {
  try {
    // atob로 디코딩 후 UTF-8 바이트 배열로 변환
    const binaryString = atob(encoded);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    // TextDecoder로 UTF-8 디코딩 (한글 지원)
    return new TextDecoder().decode(bytes);
  } catch (error) {
    console.error('Base64 디코딩 실패:', error);
    return null;
  }
};

/**
 * 쿠키에서 사용자 정보 읽기
 * @returns {object | null}
 */
export const getUserInfoFromCookie = () => {
  const value = cookies.get(USER_INFO_COOKIE_NAME);

  if (!value) return null;

  try {
    // Base64 디코딩
    const decodedValue = typeof value === 'string' ? decodeBase64(value) : value;
    if (!decodedValue) return null;

    // JSON 파싱
    return JSON.parse(decodedValue);
  } catch (error) {
    console.error('사용자 정보 파싱 실패:', error);
    return null;
  }
};

/**
 * 쿠키에서 사용자 정보 삭제
 */
export const removeUserInfoFromCookie = () => {
  removeCookie(USER_INFO_COOKIE_NAME);
};
