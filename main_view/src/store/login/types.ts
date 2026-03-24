
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  provider: string;
}

export interface LoginParams {
    email: string;
    password: string;
}

export interface LoginState {
    user: User | null;
    isAuthenticated: boolean;
    isRefreshingToken: boolean;
    phoneVerified: boolean;
    signing: boolean;
    sendedEmail: boolean;
    error: string | null;
    isInitialized: boolean;
}
