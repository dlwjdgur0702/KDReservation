import {
    adminLogin,
    sendMagicLink,
    verifyMagicLink as verifyMagicLinkApi,
    login,
    getUserInfo,
    refreshAccessToken,
    logout as logoutApi,
} from "../../apis/auth.js";

import {
    getKakaoLoginLink,
    kakaoLogin,
 } from "../../apis/oauthApi.js";

import { useLoginStore } from "./index";
import type { LoginParams } from "./types";

import {
    getGoogleLoginLink,
    googleLogin,
} from "../../apis/oauthApi.js";
import type { ErrorResponse } from "../dto/ErrorResponse.js";


export const loginActions = {
    adminLogin: async (params: LoginParams) => {
        const { setSigning, setError } = useLoginStore.getState();
        try {
            setSigning(true);
            setError(null);
            const res = await adminLogin(params);
            return res;
        } catch (err: ErrorResponse | any) {
            setError(err.message);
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
            // TODO: 어드민 설정, 롤 분리하여 Admin을 찾고 맞다면 어드민 IsAdmin true로.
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
        const { signing, setAuthentication, setError, setUser, setSigning, setPhoneVerified } = useLoginStore.getState();
        if (signing) { return; }

        login(email, password)
            .then((data) => {
            setSigning(true);

            // if(!res || !res.email) {
            //     throw new Error("사용자 정보를 확인할 수 없습니다.")
            // }
            //데이터가 있을 때면 상태를 true로 변경
            console.log("일반 로그인 성공 데이터", data);
            setUser(data);
            setPhoneVerified(data.phoneVerified);
            setAuthentication(true);
            })
            .catch((err) => {
                setAuthentication(false);
                setError(err.message);
            })
            .finally(() => {
                setSigning(false);
            })
        // try {
        //     setSigning(true);
        //     //백엔드에 로그인 요청
        //     const res = await login(email, password);

        //     // if(!res || !res.email) {
        //     //     throw new Error("사용자 정보를 확인할 수 없습니다.")
        //     // }
        //     //데이터가 있을 때면 상태를 true로 변경
        //     console.log("일반 로그인 성공 데이터", res);
        //     setUser(res);
        //     setPhoneVerified(res.phoneVerified);
        //     setAuthentication(true);
        // } catch (err : any) {
        //     //실패 시 인증 상태를 확실히 false로 초기화
        //     setAuthentication(false);
            
        //     // const serverMessage = err.response?.data?.message || "";

        //     // if(serverMessage.includes("social")) {
        //     //     setSocialModal(true, serverMessage)
        //     // } else {
        //     console.log(err)
        //     const message = err instanceof Error ? err.message : "비밀번호를 다시 확인해보세요.";
        //     setError(message);
        //     return message
        //     // }
            
        // } finally {
        //     setSigning(false);
        // }
    },

    logout: async () => {
        const { setIsLogingOut, setAuthentication, setIsAdmin, setUser, reset, isAdmin } = useLoginStore.getState();
        
        try {
            setIsLogingOut(true)
            await logoutApi();
            if (isAdmin) {
                window.location.href = "/admin/login";
            } else {
                window.location.href = "/login";
            }
            setAuthentication(false)
            setUser(null)
            setIsAdmin(false)
            reset();
        } catch (err) {
            console.error("로그아웃 실패:", err);
            // 에러가 발생해도 로컬 상태는 초기화하고 로그인 페이지로 이동
            if (isAdmin) {
                window.location.href = "/admin";
            } else {
                window.location.href = "/";
            }
        } finally {
            setIsLogingOut(false)
        }
    },
    requestUserInfoByToken: async () => {
        const {
            setUser,
            setAuthentication,
            setError,
            setSigning,
            setIsAdmin,
            setPhoneVerified,
            setInitialized
        } = useLoginStore.getState();
        try {
            setSigning(true);
            // setAuthentication(false);
            setError(null);
            setPhoneVerified(false);
            const value = await getUserInfo();
            setUser(value);
            setPhoneVerified(value.phoneVerified);
            const isAdmin = value.roles.includes("ADMIN");
            setIsAdmin(isAdmin);
            setAuthentication(true);
        } catch (err: ErrorResponse | any) {
            if (err.status === 401) {
                setAuthentication(false);
            }
        } finally {
            setSigning(false);
            setInitialized(true); // 무한 루프 방지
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
                setAuthentication(false);
                setInitialized(true)
                setIsAdmin(false)
                clearPendingRequests();
            } finally {
                setRefreshingToken(false);
                setInitialized(true)
            }
        }
    },
    //카카오 로그인 추가
    kakaoAuthorize: () => {
        const { setSigning, setError } = useLoginStore.getState();
        try {
            setSigning(true);
            setError(null);
            const kakaoURL = getKakaoLoginLink();
            window.location.href = kakaoURL;
            //백엔드에 코드 전달
            
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "로그인 중 오류가 발생했습니다";
            setError(message);
            setSigning(false);
            console.error("카카오 로그인 실패", error);
        }
    },
    kakaoLogin: async (code: string) => {
        const { setSigning, setUser, setAuthentication, setPhoneVerified, setIsAdmin, setError } = useLoginStore.getState();

        try {
            setSigning(true)
            setError(null)
            
            const user = await kakaoLogin(code);

            if(!user) {
                throw new Error("서버로부터 유저 정보를 가져오지 못했습니다.");
            }
            console.log("받은 유저 정보 : ", user)
            setUser(user)
            setAuthentication(true)
            setPhoneVerified(user.phoneVerified)
            setIsAdmin(false)
            return true
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "로그인 중 오류가 발생했습니다";
            setError(message);
            console.error("카카오 로그인 실패", error);
        } finally {
            setSigning(false);
}
    },
    //구글 로그인 추가
     googleAuthorize: () => {
        const { setSigning, setError } = useLoginStore.getState();
        try {
            setSigning(true);
            setError(null);
            const googleURL = getGoogleLoginLink();
            window.location.href = googleURL;
            //백엔드에 코드 전달
            
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "로그인 중 오류가 발생했습니다";
            setError(message);
            setSigning(false);
            console.error("구글 로그인 실패", error);
        }
    },

    googleLogin: async(code : string) => {
        const {setSigning, setUser, setAuthentication, setPhoneVerified, setIsAdmin, setError} = useLoginStore.getState();
        try {
            setSigning(true);
            setError(null);

            const user = await googleLogin(code);
            if(!user) throw new Error("서버로부터 유저 정보를 가져오지 못했습니다.");

            setUser(user);
            setAuthentication(true);
            setPhoneVerified(user.phoneVerified);
            setIsAdmin(false);
            return true;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "로그인 중 오류가 발생했습니다";
            setError(message);
            console.error("구글 로그인 실패", error);
        } finally {
            setSigning(false);
        }

    }
}
