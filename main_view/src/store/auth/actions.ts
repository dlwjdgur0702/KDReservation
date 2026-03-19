// src/store/auth/actions.ts
import { useAuthStore } from './index';
import { authSelectors } from './selectors';

export const authActions = {
  login: (email: string, password: string) =>
    useAuthStore.getState().login(email, password),

  logout: () => useAuthStore.getState().logout(),

  clearError: () => useAuthStore.getState().clearError(),
};

export { authSelectors };
