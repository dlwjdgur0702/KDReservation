// src/store/login/selectors.ts
import { useLoginStore } from "./index";

export const loginSelectors = {
    useUser: () => useLoginStore((state) => state.user),
    useIsAuthenticated: () => useLoginStore((state) => state.isAuthenticated),
    usePhoneVerified: () => useLoginStore((state) => state.phoneVerified),
    useSigning: () => useLoginStore((state) => state.signing),
    useSendedEmail: () => useLoginStore((state) => state.sendedEmail),
    useError: () => useLoginStore((state) => state.error),
    useIsInitialized: () => useLoginStore((state) => state.isInitialized),
};
