// src/components/auth/AuthInitializer.jsx
import { useEffect } from "react";
import { loginSelectors, useLoginStore } from "../../store";
import {
    getTokenFromCookie,
    getRefreshTokenFromCookie,
} from "../../utils/cookie";
import { refreshAccessToken } from "../../apis/auth";

/**
 * 앱 초기화 시 쿠키에 저장된 인증 정보를 확인하여
 * 로그인 상태를 복원하는 컴포넌트
 */
const AuthInitializer = () => {
    const { setUser, setAuthentication, setPhoneVerified, setInitialized, setRefreshingToken } =
        useLoginStore();
    

    useEffect(() => {
        const token = getTokenFromCookie();
        // TODO: 유저 정보 변경시
        if (token) {
            // store 상태 복원
            setUser(token);
            setAuthentication(true);
            setPhoneVerified(userInfo.phoneVerified);
            setInitialized(true);
            console.log("[AuthInitializer] 로그인 상태 복원 완료");
        } else {
            console.log("[AuthInitializer] access token 인증 정보 없음");
            // TODO: refresh access token
            setRefreshingToken(true);
            refreshAccessToken().then((res) => {
                // 새 access token을 쿠키에 저장하고 store 상태 복원
                console.log(
                    "[AuthInitializer] refresh token으로 로그인 상태 복원 완료",
                );
                setUser(res);
                setAuthentication(true);
                setPhoneVerified(res.phoneVerified);
                setRefreshingToken(false);
                setInitialized(true);
            }).catch((err) => {
                console.log("[AuthInitializer] refresh token으로 로그인 상태 복원 실패", err);
                setRefreshingToken(false);
                setInitialized(true);
            });
        }
    }, [setAuthentication, setUser, setPhoneVerified]);

    return null; // UI는 렌더링하지 않음
};

export default AuthInitializer;
