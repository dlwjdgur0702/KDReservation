import { useEffect, useRef } from "react";
import { loginActions } from "../../store";
import { useNavigate, useSearchParams } from "react-router-dom";

const GoogleRedirectPage = () => {

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    //주소창에서 ?code부분 가져오기
    const code = searchParams.get(`code`);

    //요청 중복 방지, 실행 여부를 기억하는 변수
    const hasReqeusted = useRef(false);

    useEffect(() => {
        if (code && !hasReqeusted.current) { //zustand 상태 
            hasReqeusted.current = true; //잠금

            console.log("🚀 구글 로그인 시도 중... 코드:", code);

            loginActions.googleLogin(code).then((result) => {
                if (result) {
                    //성공 시 메인으로 이동 (뒤로가기 방지)
                    navigate("/", {replace : true});
                } else {
                    navigate("/login")
                }
            }).catch((error) => {
                console.error("구글 로그인 에러 : " , error);
                navigate("/login");
            });
        }
    }, [code, navigate])

    return (
        <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100vh' 
        }}>
            {/* 유저가 지루하지 않게 간단한 로딩 표시 */}
            <h2>구글 계정 확인 중...</h2>
            <p>잠시만 기다려 주세요. 야구장으로 모십니다! ⚾</p>
        </div>
    );

};

export default GoogleRedirectPage;