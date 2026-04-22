
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  phoneVerified: boolean;
  provider: string;
  status: string;
}

export interface LoginParams {
    email: string;
    password: string;
}

/**
 * 대기 중인 요청 콜백 타입
 * 리프레시 성공 후 새 토큰과 함께 호출됨
 */
export type PendingRequestCallback = (token: string) => void;

export interface LoginState {
    user: User | null;
    isAuthenticated: boolean;
    isRefreshingToken: boolean;
    isAdmin: boolean;
    isLogingOut: boolean;
    phoneVerified: boolean;
    signing: boolean;
    sendedEmail: boolean;
    error: string | null;
    isInitialized: boolean;
    /**
     * 리프레시 토큰 갱신 중 대기 중인 요청 콜백 큐
     * 다중 401 에러 발생 시 하나의 리프레시만 실행되도록 함
     */
    pendingRequests: PendingRequestCallback[];
}
