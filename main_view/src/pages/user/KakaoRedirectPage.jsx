import { useEffect } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { loginActions } from "@/store";

const KakaoRedirectPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const code = searchParams.get("code")
    const navigate = useNavigate()
    useEffect(() => {
        if (code) {
            loginActions.kakaoLogin(code).then((result) => {
                if (result) {
                    navigate("/")
                }
            })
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