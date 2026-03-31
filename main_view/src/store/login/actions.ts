import {
    adminLogin,
    sendMagicLink,
    verifyMagicLink as verifyMagicLinkApi,
    login,
    getUserInfo,
    refreshAccessToken,
    logout as logoutApi,
    // @ts-expect-error - .js file import
} from "../../apis/auth.js";

import { useLoginStore } from "./index";
import type { LoginParams } from "./types";

export const loginActions = {
    adminLogin: async (params: LoginParams) => {
        const { setSigning, setError } = useLoginStore.getState();

        try {
            setSigning(true);
            setError(null);
            const res = await adminLogin(params);
            return res;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("로그인 실패:", err);
        } finally {
            setSigning(false);
        }
    },
    sendMagicLink: async (email: string) => {
        const { setSendedEmail, setError } = useLoginStore.getState();
        try {
            setSendedEmail(true);
            const res = await sendMagicLink(email);
            return res;
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("Magic Link 전송 실패:", err);
        }
    },
    verifyMagicLink: async (token: string) => {
        const { setSigning, setUser, setAuthentication, setError, setIsAdmin } =
            useLoginStore.getState();
        try {
            setSigning(true);
            setError(null);

            const res = await verifyMagicLinkApi(token);
            console.log(res);

            // Store 상태 업데이트
            setAuthentication(true);
            setUser(res);
            // TODO: 어드민 설정, 롤 분리하여 Admin을 찾고 맞다면 어드민 IsAmin true로.
            setIsAdmin(true);

            // userInfo 쿠키는 백엔드에서 설정됨
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
            console.error("마법 링크 검증 실패:", err);
        } finally {
            setSigning(false);
        }
    },
    login: async (email: string, password: string) => {
        const {
            setAuthentication,
            setError,
            setUser,
            setSigning,
            setPhoneVerified,
        } = useLoginStore.getState();

        try {
            setSigning(true);
            setError(null);
            const res = await login(email, password);
            setAuthentication(true);
            setUser(res);
            setPhoneVerified(res.phoneVerified);
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
        } finally {
            setSigning(false);
        }
    },
    logout: async () => {
        const { reset, isAdmin } = useLoginStore.getState();
        try {
            await logoutApi();
            if (isAdmin) {
                window.location.href = "/admin/login";
            } else {
                window.location.href = "/login";
            }
            reset();
        } catch (err) {
            console.error("로그아웃 실패:", err);
            // 에러가 발생해도 로컬 상태는 초기화하고 로그인 페이지로 이동
            if (isAdmin) {
                window.location.href = "/admin";
            } else {
                window.location.href = "/";
            }
        }
    },
    requestUserInfoByToken: async (token: string) => {
        const {
            setUser,
            setAuthentication,
            setError,
            setSigning,
            setIsAdmin,
            setPhoneVerified,
            signing,
            setInitialized
        } = useLoginStore.getState();
        if (!token || signing) {
            return;
        }
        try {
            setAuthentication(false);
            setError(null);
            setSigning(true);
            setPhoneVerified(false);
            const value = await getUserInfo(token);
            setUser(value);
            setPhoneVerified(value.phoneVerified);
            const isAdmin = value.roles.includes("ADMIN");
            setIsAdmin(isAdmin);
            setAuthentication(true);
            setInitialized(true)
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message);
        } finally {
            setSigning(false);
        }
    },
    refreshToken: async () => {
        const {
            setUser,
            setAuthentication,
            setError,
            setIsAdmin,
            setPhoneVerified,
            setRefreshingToken,
            setInitialized,
            clearPendingRequests
        } = useLoginStore.getState();
        const { isRefreshingToken } = useLoginStore.getState();
        
        if (!isRefreshingToken) {
            try {
                setAuthentication(false);
                setRefreshingToken(true);
                setError(null);
                setPhoneVerified(false);
                const value = await refreshAccessToken();
                setUser(value);
                setPhoneVerified(value.phoneVerified);
                const isAdmin = value.roles.includes("ADMIN");
                setIsAdmin(isAdmin);
                setAuthentication(true);
                setInitialized(true)
            } catch (err) {
                const message =
                    err instanceof Error
                        ? err.message
                        : "알 수 없는 오류가 발생했습니다";
                setError(message);
                clearPendingRequests();
            } finally {
                setRefreshingToken(false);
            }
        }
    },
};
