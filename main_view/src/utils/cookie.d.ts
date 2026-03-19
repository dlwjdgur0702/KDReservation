// src/utils/cookie.d.ts
export declare const setTokenInCookie: (token: string, maxAge?: number) => void;
export declare const getTokenFromCookie: () => string | null;
export declare const removeTokenFromCookie: () => void;
