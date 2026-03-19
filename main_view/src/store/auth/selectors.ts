// src/store/auth/selectors.ts
import { useAuthStore } from './index';

export const authSelectors = {
  useUser: () => useAuthStore((state) => state.user),
  useToken: () => useAuthStore((state) => state.token),
  useIsAuthenticated: () => useAuthStore((state) => state.isAuthenticated),
  useLoading: () => useAuthStore((state) => state.loading),
  useError: () => useAuthStore((state) => state.error),
};
