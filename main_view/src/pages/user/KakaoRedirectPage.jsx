import { useEffect, useRef } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { loginActions } from "@/store";

const KakaoRedirectPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const code = searchParams.get("code")
    const navigate = useNavigate()

    //요청 중복 방지, 실행 여부를 기억하는 변수
    const hasReqeusted = useRef(false);

    useEffect(() => {
        if (code && !hasReqeusted.current) {
            console.log("카카오 로그인 요청 시도🚀, 코드 : ", code);
            hasReqeusted.current = true; //true로 잠금

            loginActions.kakaoLogin(code).then((result) => {
                if (result) {
                    // 성공 시 메인으로 이동 (뒤로가기 방지용 replace)
                    navigate("/", {replace : true});
                } else {
                    navigate("/login");
                }
            }).catch(() => {
                navigate("/login");
            });
        }
    }, [code, navigate])
    
    return(
        <div>
           카카오 로그인 처리중...
           <p>잠시만 기다려 주세요. 야구장으로 모십니다! ⚾</p>
        </div>
    )
}
export default KakaoRedirectPage;