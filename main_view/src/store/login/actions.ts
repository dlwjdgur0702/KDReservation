import {
    adminLogin,
    sendMagicLink,
    verifyMagicLink as verifyMagicLinkApi,
    login,
    logout as logoutApi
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
            
            const res = await adminLogin(params)
            return res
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
            setSendedEmail(true)
            const res = await sendMagicLink(email)
            return res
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
        const { setSigning, setUser, setAuthentication, setError } = useLoginStore.getState();
        try {
            setSigning(true);
            setError(null);

            const res = await verifyMagicLinkApi(token);
            console.log(res)

            // Store 상태 업데이트
            setAuthentication(true);
            setUser(res);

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
        const { setAuthentication, setError, setUser, setSigning, setPhoneVerified } = useLoginStore.getState();
        setSigning(true)
        try {
            const data = await login(email, password)
            console.log(data)
            
        } catch (err) {
            const message = err instanceof Error
                    ? err.message
                    : "알 수 없는 오류가 발생했습니다";
            setError(message)
            setSigning(false)
        }
    },
    logout: async () => {
        const { reset } = useLoginStore.getState();
        try {
            await logoutApi();
            reset();
            window.location.href = '/admin/login';
        } catch (err) {
            console.error("로그아웃 실패:", err);
            // 에러가 발생해도 로컬 상태는 초기화하고 로그인 페이지로 이동
            reset();
            window.location.href = '/admin/login';
        }
    }
};
