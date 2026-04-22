import api from "./axios";

const Kakao = {
    rest_api_key: import.meta.env.VITE_KAKAO_REST_API_KEY,
    redirect_uri: import.meta.env.VITE_KAKAO_REDIRECT_URI,
    auth_code_path: "https://kauth.kakao.com/oauth/authorize",
};

const Google = {
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    redirect_uri: import.meta.env.VITE_GOOGLE_REDIRECT_URI,
    auth_code_path: "https://accounts.google.com/o/oauth2/v2/auth",
};

export const getKakaoLoginLink = () => {
    return `${Kakao.auth_code_path}?client_id=${Kakao.rest_api_key}&redirect_uri=${Kakao.redirect_uri}&response_type=code`;
};

export const kakaoLogin = async (code) => {
    try {
        const res = await api.post(`/oauth/kakao?code=${code}`);
        console.log("로그인 성공:", res.data);
        return res.data;
    } catch (error) {
        console.error("카카오 로그인 실패:", error);
        throw error.response.data;
    }
};

export const getGoogleLoginLink = () => {
    console.log(Google.redirect_uri)
    const scope = "https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email";
    return `${Google.auth_code_path}?client_id=${Google.client_id}&redirect_uri=${Google.redirect_uri}&response_type=code&scope=${encodeURIComponent(scope)}`;
};

export const googleLogin = async (code) => {
    try {
        const res = await api.post(`/oauth/google?code=${code}`);
        return res.data;
    } catch (error) {
        console.error("구글 로그인 실패:", error);
        throw error.response.data;
    }
};
