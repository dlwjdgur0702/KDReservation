// src/store/login/selectors.ts
import { useLoginStore } from "./index";

export const loginSelectors = {
    useUser: () => useLoginStore((state) => state.user),
    useIsAuthenticated: () => useLoginStore((state) => state.isAuthenticated),
    useIsRefreshingToken: () => useLoginStore((state) => state.isRefreshingToken),
    usePhoneVerified: () => useLoginStore((state) => state.phoneVerified),
    useSigning: () => useLoginStore((state) => state.signing),
    useIsLogingOut: () => useLoginStore((state) => state.isLogingOut),
    useSendedEmail: () => useLoginStore((state) => state.sendedEmail),
    useError: () => useLoginStore((state) => state.error),
    useIsInitialized: () => useLoginStore((state) => state.isInitialized),
    useIsAdmin: () => useLoginStore((state) => state.isAdmin),
};
