import api from "./axios";

const rest_api_key = `b2737983974b0cbfd21cdf3d35001b22`
const redirect_uri = `http://localhost:5173/user/kakao`

const auth_code_path = `https://kauth.kakao.com/oauth/authorize`

export const getKakaoLoginLink = () => {

    const kakaoURL = `${auth_code_path}?client_id=${rest_api_key}&redirect_uri=${redirect_uri}&response_type=code`;

    return kakaoURL;
}

export const kakaoLogin = async (code) => {
    try {
        const res = await api.post(`http://localhost:8080/api/oauth/kakao?code=${code}`)
        console.log("로그인 성공:", res.data)
        return res.data;
    } catch (error) {
        console.error("로그인 실패:", error)
    }
}
