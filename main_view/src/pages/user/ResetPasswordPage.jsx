import { useNavigate, useSearchParams } from "react-router-dom"
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Button } from "@/components";

const ResetPasswordPage = () => {

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    //URL에서 (?token=...) 중 token 값을 가져옴
    const token = searchParams.get('token');

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (token) {
            try {
                // JWT의 구조: Header.Payload.Signature
                // Payload는 두 번째([1]) 섹션
                const base64Payload = token.split('.')[1];
                const payload = JSON.parse(atob(base64Payload));
                setEmail(payload.email); // 토큰 안에 저장된 email 추출
            } catch (error) {
                console.error("토큰 해독 실패:", error);
                alert("유효하지 않은 토큰 형식입니다.");

            }
        }
    }, [token]);

    const handleResetPassword = async(e) => {
        e.preventDefault(); //폼 제출 시 새로고침 방지..

        if(password!== passwordConfirm) {
            alert("비밀번호가 일치하지 않습니다.");
            return;
        }

        if(!token) {
            alert("유효하지 않은 접근입니다. 토큰이 없습니다.");
            return;
        }
        setLoading(true);

        try{
            //백엔드 API 호출
            const response = await axios.post('/api/users/password-reset/confirm', {
                token : token,
                password : password,
                password2 : passwordConfirm
            });

            if(response.status === 200) {
                alert("비밀번호가 성공적으로 변경되었습니다. 로그인 페이지로 이동합니다.")
                navigate('/login'); 
            }
        } catch (error) {
            console.error("비밀번호 변경 중 오류 발생 :", error);
            const errorMsg = error.response?.data || "만료되었거나 잘못된 토큰입니다.";
            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return(
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
                <h2 className="mb-6 text-2xl font-bold text-center text-gray-800">새 비밀번호 설정</h2>
                
                <form onSubmit={handleResetPassword} className="space-y-4">
                    {/* 이메일 표시 필드 (수정 불가능하게 readOnly 설정) */}
                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">대상 계정</label>
                        <input
                            type="text"
                            value={email}
                            readOnly
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-500 cursor-not-allowed"
                        />
                    </div>

                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">새 비밀번호</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                            placeholder="8자 이상 입력"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">비밀번호 확인</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                            placeholder="비밀번호 재입력"
                            value={passwordConfirm}
                            onChange={(e) => setPasswordConfirm(e.target.value)}
                            required
                        />
                    </div>

                    <div className="pt-2">
                        
                        <Button
                        type="submit"
                        variant="primary"
                        className="w-full"
                        disabled={loading}>
                            {loading? "처리 중..." : "비밀번호 업데이트"}
                        </Button>
                    
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetPasswordPage;