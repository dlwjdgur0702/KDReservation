import React, { useState } from "react";
import logo from "../../assets/Gemini_Generated_logo22.png";
import { Navigate, useNavigate } from "react-router-dom";


const LoginPage = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 relative overflow-hidden">
            {/* 배경 흐림 효과 요소 */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-green-200/30 rounded-full -mr-48 -mt-24 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-lime-200/30 rounded-full -ml-32 -mb-16 blur-3xl" />

            {/* 메인 로그인 박스 영역 (main 태그가 내용물을 감싸도록 수정) */}
            <main className="flex flex-1 items-center justify-center px-6 py-12 z-10">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl shadow-lg p-8 md:p-10">
                        {/* Logo */}
                        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
                                                                {/*버튼 클릭 시 손가락 커서 모양으로 바꿔줌*/}
                            <h1 className="text-3xl font-extrabold text-green-800">HIT3</h1>
                            <img src={logo} alt="logo" className="w-20 h-20" />
                        </div>

                        <form className="space-y-6">
                            <div className="mt-5">
                                <label className="block text-s font-bold mb-2">Email</label>
                                <input
                                    type="text"
                                    placeholder="Email 형식으로 입력해 주십시오."
                                    className="w-full px-4 py-3 rounded-r 
                                bg-slate-100 focus:outline-none focus:ring-2 focus:ring-green-400">
                                </input>
                            </div>

                            <div>
                                <label className="block text-s font-bold mb-2">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="********"
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-lg
                                    bg-slate-100 focus:outline-none focus:ring-2 focus:ring-green-400">
                                    </input>

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 transform -translate-y-1/2
                                    text-sm text-green-700 font-bold hover:text-green-900">
                                        {showPassword ? "숨기기" : "보기"}
                                    </button>
                                </div>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" />Remember me
                                </label>
                                <a href="#" className="text-green-700 font-semibold">비밀번호를 잊어버리셨나요??</a>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-green-500 hover:bg-green-700 text-white font-bold 
                            py-3 rounded-lg transition">
                                로그인
                            </button>
                        </form>

                        <div className="my-8 flex items-center">
                            <div className="flex-1 border-t">
                                <span className="px-3 text-xs text-slate-300">social</span>
                                <div className="flex-1 border-t"></div>
                            </div>
                        </div>


                        <div className="grid grid-cols-2 gap-4">
                            <button className="border rounded-lg py-3 bg-yellow-300 hover:brightness-90">
                                KAKAO
                            </button>
                            <button className="border rounded-lg py-3 bg-white hover:bg-slate-100">
                                GOOGLE
                            </button>
                        </div>

                        <div className="mt-8 text-center text-sm">
                            HIT3에 가입해주세요!!!
                            <a href="#" className="ml-1 text-green-900 font-bold">   회원가입</a>
                        </div>

                    </div>
                </div>
            </main>

            {/*footer*/}
            <footer className="bg-slate-100 px-8 py-6 text-sm flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                    <a href="#" className="hover:text-gray-700">[회사소개]</a>
                    <a href="#" className="hover:text-gray-700">[이용약관]</a>
                    <a href="#" className="hover:text-gray-700">[개인정보 처리방침]</a>
                    <a href="#" className="hover:text-gray-700">[고객센터]</a>
                </div>
                    <p className="text-slate-500">Copyright ©2026 KD Reservation All rights reserved.</p>
            </footer>
        </div>
    );
};
export default LoginPage;
