import { useEffect } from "react";
import { loginActions } from "../../store";
import { useNavigate, useSearchParams } from "react-router-dom";

const GoogleRedirectPage = () => {

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    //주소창에서 ?code부분 가져오기
    const code = searchParams.get(`code`);

    useEffect(() => {
        // console.log(code)
        if (code) { //zustand 상태 
            loginActions.googleLogin(code).then((result) => {
                if (result) {
                    navigate("/")
                }
            })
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