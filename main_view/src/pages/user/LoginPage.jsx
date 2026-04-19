import React, { useEffect, useState } from "react";
import logo from "../../assets/Headerlogo333.png";
import { Link, Navigate, useNavigate } from "react-router-dom";
import LogoBrand from "../../components/users/login/UserLogoBrand";
import { loginActions, loginSelectors, useLoginStore } from "@/store";
import { useForm } from "react-hook-form";
import { ErrorMessage } from "@/components";

import kakao_login_large_wide_han from "../../assets/kakao_login_large_wide_han.png"


const LoginPage = () => {
    const [showPassword, setShowPassword] = useState(false);
    const serverError = loginSelectors.useError()
    const isAuthenticated = loginSelectors.useIsAuthenticated();

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        clearErrors,
        watch
    } = useForm({
        defaultValues: {
            email: "",
            password: ""
        }
    })

    const watchAllFields = watch()

    useEffect(() => {
        if (isAuthenticated) {
            window.location.href = "/";
        }
    }, [isAuthenticated]);

    useEffect(() => {

        if (serverError) {
            setError("email", { type: "manual", message: serverError })
        }
    }, [serverError]);

    const navigate = useNavigate();

    const handleLogin = (data) => {
        loginActions.login(data.email, data.password)
    }

    const handleKakaoLogin = () => {
        loginActions.kakaoAuthorize()
    }

    const handleGoogleLogin = () => {
        loginActions.googleAuthorize()
    }
    // console.log(error)
    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 relative overflow-hidden">

            {/* 배경 흐림 효과 요소 */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-green-100/30 rounded-full -mr-48 -mt-24 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-lime-100/30 rounded-full -ml-32 -mb-16 blur-3xl" />

            {/* 메인 로그인 박스 영역 (main 태그가 내용물을 감싸도록 수정) */}
            <main className="flex flex-1 items-center justify-center px-6 py-12 z-10">

                <div className="w-full max-w-lg">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 md:p-14 border border-slate-50">

                        {/* Logo */}
                        <LogoBrand logo={logo}></LogoBrand>

                        <form onSubmit={handleSubmit(handleLogin)} className="space-y-4">
                            <div className="mt-5">
                                <label className="block text-m font-bold mb-2 ml-1 text-slate-700">Email</label>
                                <input
                                    type="text"
                                    // placeholder="Email 형식으로 입력해 주십시오."
                                    {...register("email", {
                                        required: "이메일을 입력해주세요."
                                    })}
                                    className="w-full px-5 py-4 rounded-lg 
                                bg-slate-100 focus:outline-none focus:ring-2 focus:ring-green-400">
                                </input>
                            </div>

                            <div>
                                <label className="block text-m font-bold mb-2 ml-1 text-slate-700">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        {...register("password", {
                                            required: "비밀번호를 입력해주세요.",
                                            minLength: { value: 8, message: "최소 8자 이상 입력해주세요." }
                                        })}
                                        className="w-full px-5 py-4 rounded-lg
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

                            {/* 에러 메시지 출력부: 우선순위 조정 */}
                            <div className="min-h-[24px]"> {/* 에러 메시지 유무에 따른 덜컹거림 방지 */}
                                {errors.email ? (
                                    <ErrorMessage message={errors.email.message} />
                                ) : errors.password ? (
                                    <ErrorMessage message={errors.password.message} />
                                ) : serverError ? (
                                    <ErrorMessage message={serverError} />
                                ) : null}
                            </div>
                            {/* {errors.password && (<ErrorMessage message={errors.password.message} />)} */}
                            {/* <div className="flex justify-end items-center mt-1">

                                <a href="#" className="text-green-700 font-semibold text-end"
                                // style={{ fontFamily: "'Roboto', sans-serif" }}
                                >비밀번호 찾기</a>
                            </div> */}

                            <button
                                type="submit"
                                // onClick={() => navigate('/')}
                                className="w-full h-[56px] flex items-center justify-center bg-green-500 hover:bg-green-600 text-white font-bold text-[18px] rounded-2xl transition-all duration-200 active:scale-[0.98] shadow-sm mt-4"
                                >
                                로그인
                            </button>
                        </form>

                        {/* <div className="my-8 flex items-center">
                            <div className="flex-1 border-t">
                                <span className="px-3 text-xs text-slate-300">social</span>
                                <div className="flex-1 border-t"></div>
                            </div>
                        </div> */}

                        <div className="flex flex-col gap-3 mt-4">

                            <button
                                onClick={handleKakaoLogin}
                                className="w-full h-[56px] rounded-2xl overflow-hidden hover:brightness-95 transition-all duration-200 active:scale-[0.98] shadow-sm focus:outline-none"
                            >
                                <img
                                    src={kakao_login_large_wide_han}
                                    alt="카카오로 로그인"
                                    className="w-full h-full object-fill"
                                />
                            </button>

                            <button
                                onClick={handleGoogleLogin}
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
                                    <span className="text-gray-600 font-semibold text-[15px] -ml-6" style={{ fontFamily: "'Roboto', sans-serif" }} > {/* 로고 너비만큼 왼쪽 마진을 빼줘서 완전 중앙 유지 */}
                                        Sign in with Google
                                    </span>
                                </div>
                            </button>

                            
                        </div>
<<<<<<< HEAD



                        <div className="mt-8 text-center text-m">
                            아직 HIT3 회원이 아니신가요???
                            <Link to="/register" className="ml-1 text-green-900 font-bold">회원가입</Link>
=======
                    
                        
                        <div className="mt-8 text-center text-sm">
                            HIT3에 가입해주세요!!!
                            <Link to="/signup" className="ml-1 text-green-900 font-bold">회원가입</Link>
>>>>>>> ljh
                        </div>

                    </div>
                </div>
            </main>

        </div>
    );
};
export default LoginPage;
