// src/utils/cookie.js

const COOKIE_NAME = 'token';

/**
 * 토큰을 쿠키에 저장
 * @param {string} token - JWT 토큰
 * @param {number} maxAge - 쿠키 유효기간 (초), 기본값 7일
 */
export const setTokenInCookie = (token, maxAge = 7 * 24 * 60 * 60) => {
  const options = [
    `path=/`,
    `max-age=${maxAge}`,
    'SameSite=Strict',
  ];

  // 프로덕션 환경에서만 Secure 옵션 추가
  if (import.meta.env.PROD || process.env.NODE_ENV === 'production') {
    options.push('Secure');
  }

  document.cookie = `${COOKIE_NAME}=${token}; ${options.join('; ')}`;
};

/**
 * 쿠키에서 토큰 읽기
 * @returns {string | null}
 */
export const getTokenFromCookie = () => {
  const name = `${COOKIE_NAME}=`;
  const cookies = document.cookie.split(';');

  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith(name)) {
      return cookie.substring(name.length);
    }
  }

  return null;
};

/**
 * 쿠키에서 토큰 삭제
 */
export const removeTokenFromCookie = () => {
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
};
