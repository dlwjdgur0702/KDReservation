// src/store/auth/index.ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { AuthStore, AuthState, User } from './types';
import { getTokenFromCookie } from '@/utils/cookie.js';
// @ts-expect-error - .js file import
import { login as loginApi } from '@/apis/auth.js';

interface AuthStateWithActions extends AuthStore {}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export const useAuthStore = create<AuthStateWithActions>()(
  devtools(
    (set, get) => ({
      ...initialState,

      login: async (email: string, password: string) => {
        const { setLoading, setError, setUser, setToken } = get();
        try {
          setLoading(true);
          setError(null);

          // API call - 백엔드에서 쿠키를 설정함
          const response = await loginApi(email, password);

          // 백엔드에서 쿠키를 설정하므로 프론트엔드에서는 상태만 업데이트
          // 쿠키에서 토큰을 읽어서 상태에 저장
          const tokenFromCookie = getTokenFromCookie();
          setToken(tokenFromCookie);
          setUser(response);
          set({ isAuthenticated: true });
        } catch (err) {
          const message = err instanceof Error ? err.message : '로그인에 실패했습니다';
          setError(message);
          throw err;
        } finally {
          setLoading(false);
        }
      },

      logout: () => {
        // Remove token from cookie
        document.cookie = 'token=; path=/; max-age=0';

        // Reset state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      setLoading: (loading: boolean) => set({ loading }),
      setError: (error: string | null) => set({ error }),
      clearError: () => set({ error: null }),
      setUser: (user: User | null) => set({ user }),
      setToken: (token: string | null) => set({ token }),
    }),
    { name: 'AuthStore' },
  ),
);
