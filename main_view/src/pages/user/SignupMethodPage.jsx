import React from "react";
import { useNavigate } from "react-router-dom";
import LogoBrand from "../../components/users/login/UserLogoBrand";
import logo from "../../assets/Headerlogo333.png";
import kakaoBtn from "../../assets/kakao_final.png";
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

                        <div className="flex flex-col items-center gap-4">
                            {/* 1. 일반 회원가입 박스 */}
                            <button 
                                onClick={handleEmailSignup}
                                className="w-full group flex items-center justify-between p-5 rounded-2xl bg-green-600 hover:bg-green-700 transition-all duration-300 shadow-md hover:shadow-lg h-[58px]"
                            >
                                <div className="text-left flex items-center gap-3">
                                    <p className="font-bold text-white text-lg">일반 회원가입</p>
                                    <p className="text-[11px] text-green-100 opacity-80">본인인증 후 가입</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                                    <span className="text-white font-bold text-xl">→</span>
                                </div>
                            </button>

                            {/* 2. 카카오 가입 버튼 */}
                            <button
                                onClick={handleKakaoSignup}
                                className="w-full h-[56px] rounded-2xl overflow-hidden hover:scale-[1.01] transition-transform duration-200 focus:outline-none shadow-sm"
                            >
                                <img
                                    src={kakaoBtn}
                                    alt="카카오로 회원가입"
                                    className="w-full h-full object-fill"
                                />
                            </button>

                            {/* 3. 구글 가입 버튼 */}
                            <button
                                onClick={handleGoogleSignup}
                                className="w-full h-[56px] flex items-center rounded-2xl bg-white border border-gray-300 hover:bg-gray-50 transition-all duration-200 shadow-sm focus:outline-none px-5" // px-5로 로고 여백 확보
                            >
                                {/* 구글 SVG 로고 */}
                                <div className="flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-6 h-6">
                                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                                    </svg>
                                </div>

                                {/* 텍스트 중앙 정렬을 위한 컨테이너 */}
                                <div className="flex-grow text-center">
                                    <span className="text-gray-600 font-semibold text-[15px] -ml-6"> {/* 로고 너비만큼 왼쪽 마진을 빼줘서 완전 중앙 유지 */}
                                        Sign up with Google
                                    </span>
                                </div>
                            </button>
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