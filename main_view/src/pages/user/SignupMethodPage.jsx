import React from "react";
import { useNavigate } from "react-router-dom";
import LogoBrand from "../../components/users/login/UserLogoBrand";
import logo from "../../assets/Headerlogo333.png";
import kakaoBtn from "../../assets/kakao_icon.png";
import googleBtn from "../../assets/google_icon.png";
import { loginActions } from "@/store";

const SignupMethodPage = () => {
    const navigate = useNavigate();

    const handleKakaoSignup = () => {
        loginActions.kakaoAuthorize();
    };

    const handleGoogleSignup = () => {
        loginActions.googleAuthorize();
    };

    const handleEmailSignup = () => {
        navigate("/register");
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 relative overflow-hidden font-sans">
            {/* 배경 효과 */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-green-200/20 rounded-full -mr-48 -mt-24 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-lime-200/20 rounded-full -ml-32 -mb-16 blur-3xl" />

            <main className="flex flex-1 items-center justify-center px-4 py-12 z-10">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-10 text-center border border-slate-100">
                        <LogoBrand logo={logo} />
                        
                        <h2 className="text-2xl font-extrabold text-gray-800 mt-8 mb-2">회원가입</h2>
                        <p className="text-gray-500 mb-10 text-sm">KD Reservation의 다양한 서비스를 경험해보세요.</p>

                        <div className="flex flex-col items-center gap-6">
                            {/* 1. 일반 회원가입 박스 */}
                            <button 
                                onClick={handleEmailSignup}
                                className="w-full group flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 hover:border-green-500 hover:bg-green-50 transition-all duration-300 shadow-sm hover:shadow-md"
                            >
                                <div className="text-left flex items-center gap-3">
                                    <p className="font-bold text-gray-800">일반 회원가입</p>
                                    <p className="text-[10px] text-gray-400">본인인증 후 가입</p>
                                </div>
                                <span className="text-slate-300 group-hover:text-green-500 font-bold text-xl">→</span>
                            </button>

                            {/* 소셜 가입 로고 버튼들 */}
                            <div className="flex flex-col gap-4 w-full items-center">
                                {/* 2. 카카오 가입 이미지 버튼 */}
                                <button 
                                    onClick={handleKakaoSignup}
                                    className="hover:scale-105 transition-transform duration-200 focus:outline-none"
                                >
                                    <img 
                                        src={kakaoBtn} 
                                        alt="카카오로 회원가입" 
                                        className="h-12 w-auto shadow-sm rounded-lg"
                                    />
                                </button>

                                {/* 3. 구글 가입 이미지 버튼 */}
                                <button 
                                    onClick={handleGoogleSignup}
                                    className="hover:scale-105 transition-transform duration-200 focus:outline-none"
                                >
                                    <img 
                                        src={googleBtn} 
                                        alt="구글로 회원가입" 
                                        className="h-12 w-auto shadow-sm rounded-lg"
                                    />
                                </button>
                            </div>
                        </div>

                        <div className="mt-10 pt-6 border-t border-slate-50 text-sm text-gray-400">
                            이미 계정이 있으신가요? 
                            <button onClick={() => navigate("/login")} className="ml-2 text-green-700 font-bold hover:underline">로그인하기</button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SignupMethodPage;
