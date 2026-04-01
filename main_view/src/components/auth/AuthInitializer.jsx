// src/components/auth/AuthInitializer.jsx
import { useEffect } from "react";
import { loginActions } from "../../store";
import { getTokenFromCookie } from "../../utils/cookie";

/**
 * 앱 초기화 시 쿠키에 저장된 인증 정보를 확인하여
 * 로그인 상태를 복원하는 컴포넌트
 *
 * 앱 초기화 시점에서만 실행되므로 요청 큐 메커니즘은 불필요합니다.
 * 다만, 실패 시 큐를 정리하여 안전하게 처리합니다.
 */
const AuthInitializer = () => {
    // const { setUser, setAuthentication, setPhoneVerified, setInitialized, setRefreshingToken, clearPendingRequests } = useLoginStore();
    // const isRefreshingToken = useLoginStore((state) => state.isRefreshingToken);

    useEffect(() => {
        const token = getTokenFromCookie();
        if (token) {
            // access token이 존재하면 store 상태 복원
            loginActions.requestUserInfoByToken();

            // setUser(token);
            // setAuthentication(true);
            // setPhoneVerified(token.phoneVerified ?? false);
            // setInitialized(true);
            console.debug("[AuthInitializer] 로그인 상태 복원 완료");
        } else {
            // access token이 없으면 refresh token으로 갱신 시도
            console.log(
                "[AuthInitializer] access token 인증 정보 없음, refresh token으로 갱신 시도",
            );

            loginActions
                .refreshToken()
                .then((res) => {
                    console.log(
                        "[AuthInitializer] refresh token으로 로그인 상태 복원 완료",
                    );

                })
                .catch((err) => {
                    console.log(
                        "[AuthInitializer] refresh token으로 로그인 상태 복원 실패",
                        err,
                    );
                });

            // setRefreshingToken(true);

            // refreshAccessToken()
            //     .then((res) => {
            //         // 새 access token을 쿠키에 저장하고 store 상태 복원
            //         console.log("[AuthInitializer] refresh token으로 로그인 상태 복원 완료");
            //         const userData = res.data || res;
            //         setUser(userData);
            //         setAuthentication(true);
            //         setPhoneVerified(userData.phoneVerified ?? false);
            //         setRefreshingToken(false);
            //         setInitialized(true);
            //     })
            //     .catch((err) => {
            //         // refresh 실패: 큐 정리 및 초기화 완료 처리
            //         console.log("[AuthInitializer] refresh token으로 로그인 상태 복원 실패", err);
            //         clearPendingRequests();
            //         setRefreshingToken(false);
            //         setInitialized(true);
            //     });
        }
    }, []);

    return null; // UI는 렌더링하지 않음
};

export default AuthInitializer;
