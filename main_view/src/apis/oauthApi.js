import api from "./axios";

//TODO : env 파일 생성후 import 변경
const Kakao = {
    rest_api_key : `b2737983974b0cbfd21cdf3d35001b22`,
    redirect_uri : `http://localhost:5173/user/kakao`,
    auth_code_path : `https://kauth.kakao.com/oauth/authorize`,
};

const Google = {
    client_id : "8994264175-pr9nvdjqiae524fu6n04vo7pl68347a8.apps.googleusercontent.com",
    redirect_uri : "http://localhost:5173/user/google",
    auth_code_path : "https://accounts.google.com/o/oauth2/v2/auth",
};

export const getKakaoLoginLink = () => {
   return `${Kakao.auth_code_path}?client_id=${Kakao.rest_api_key}&redirect_uri=${Kakao.redirect_uri}&response_type=code`;
    
};

//백엔드 통신(카카오 로그인)
export const kakaoLogin = async (code) => {
    try {
        const res = await api.post(`http://localhost:8080/api/oauth/kakao?code=${code}`,)
        console.log("로그인 성공:", res.data)
        return res.data;
    } catch (error) {
        console.error("카카오 로그인 실패:", error)
        throw error;
    }
};

export const getGoogleLoginLink = () => {
    
    const scope = "https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email";
                    //"프로필 주소  이메일 주소"
    return `${Google.auth_code_path}?client_id=${Google.client_id}&redirect_uri=${Google.redirect_uri}&response_type=code&scope=${encodeURIComponent(scope)}`;
}

export const googleLogin = async (code) => {
    try {
        const res = await api.post(`http://localhost:8080/api/oauth/google?code=${code}`);
        return res.data;
    } catch (error) {
        console.error("구글 로그인 실패:", error)
        throw error;
    }
}
