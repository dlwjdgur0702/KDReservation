import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { LoginState, PendingRequestCallback, User } from "./types";

interface LoginStateWithActions extends LoginState {
    setUser: (user: User | null) => void;
    setAuthentication: (isAuthenticated: boolean) => void;
    setRefreshingToken: (isRefreshingToken: boolean) => void;
    setPhoneVerified: (phoneVerified: boolean) => void;
    setSigning: (signing: boolean) => void;
    setIsLogingOut: (isLogingOut: boolean) => void;
    setSendedEmail: (sendedEmail: boolean) => void;
    setError: (error: string | null) => void;
    setInitialized: (initialized: boolean) => void;
    setIsAdmin: (isAdmin: boolean) => void;
    /**
     * 대기 요청 큐에 콜백 추가
     * 리프레시 진행 중 추가 401 에러가 발생한 요청을 큐에 등록
     */
    addPendingRequest: (callback: PendingRequestCallback) => void;
    /**
     * 대기 요청 큐 비우기
     * 리프레시 실패 시 큐 정리
     */
    clearPendingRequests: () => void;
    /**
     * 대기 요청 큐 처리
     * 리프레시 성공 후 모든 대기 요청을 새 토큰으로 재시도
     */
    processPendingRequests: (token: string) => void;
    reset: () => void;
}


const initialState: LoginState = {
    user: null,
    isAuthenticated: false,
    isRefreshingToken: false,
    phoneVerified: false,
    signing: true,
    isLogingOut: false,
    isAdmin: false,
    sendedEmail: false,
    error: null,
    isInitialized: false,
    pendingRequests: [],
};


export const useLoginStore = create<LoginStateWithActions>()(
    devtools(
        (set, get) => ({
            ...initialState,
            setUser: (user) => set({ user }),
            setAuthentication: (isAuthenticated) => set({isAuthenticated}),
            setRefreshingToken: (isRefreshingToken) => set({isRefreshingToken}),
            setPhoneVerified: (phoneVerified) => set({phoneVerified}),
            setSigning: (signing) => set({signing}),
            setIsLogingOut: (isLogingOut) => set({isLogingOut}),
            setSendedEmail: (sendedEmail) => set({sendedEmail}),
            setError: (error) => set({ error }),
            setInitialized: (initialized) => set({ isInitialized: initialized }),
            setIsAdmin: (isAdmin) => set({ isAdmin }),
            addPendingRequest: (callback) => {
                const currentQueue = get().pendingRequests;
                set({ pendingRequests: [...currentQueue, callback] });
            },
            clearPendingRequests: () => set({ pendingRequests: [] }),
            processPendingRequests: (token) => {
                const state = get();
                state.pendingRequests.forEach((callback) => callback(token));
                set({ pendingRequests: [] });
            },
            reset: () => set(initialState),
        }),
        { name: "LoginStore" },
    ),
);
