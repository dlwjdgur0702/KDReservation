import { create } from "zustand";
import type { LoginState, User } from "./types";
import { devtools } from "zustand/middleware";

interface LoginStateWithActions extends LoginState {
    setUser: (user: User) => void;
    setAuthentication: (isAuthenticated: boolean) => void;
    setRefreshingToken: (isRefreshingToken: boolean) => void;
    setPhoneVerified: (phoneVerified: boolean) => void;
    setSigning: (signing: boolean) => void;
    setSendedEmail: (sendedEmail: boolean) => void;
    setError: (error: string | null) => void;
    setInitialized: (initialized: boolean) => void;
    reset: () => void;
}


const initialState: LoginState = {
    user: null,
    isAuthenticated: false,
    isRefreshingToken: false,
    phoneVerified: false,
    signing: false,
    sendedEmail: false,
    error: null,
    isInitialized: false,
};


export const useLoginStore = create<LoginStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,
            setUser: (user) => set({ user }),
            setAuthentication: (isAuthenticated) => set({isAuthenticated}),
            setRefreshingToken: (isRefreshingToken) => set({isRefreshingToken}),
            setPhoneVerified: (phoneVerified) => set({phoneVerified}),
            setSigning: (signing) => set({signing}),
            setSendedEmail: (sendedEmail) => set({sendedEmail}),
            setError: (error) => set({ error }),
            setInitialized: (initialized) => set({ isInitialized: initialized }),
            reset: () => set(initialState),
        }),
        { name: "LoginStore" },
    ),
);
