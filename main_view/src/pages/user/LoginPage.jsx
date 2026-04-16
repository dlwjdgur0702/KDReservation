import React, { useEffect, useState } from "react";
import logo from "../../assets/Headerlogo333.png";
import { Link, Navigate, useNavigate } from "react-router-dom";
import LogoBrand from "../../components/users/login/UserLogoBrand";
import { loginActions, loginSelectors, useLoginStore } from "@/store";
import { useForm } from "react-hook-form";
import { ErrorMessage } from "@/components";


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
            <div className="absolute top-0 right-0 w-96 h-96 bg-green-200/30 rounded-full -mr-48 -mt-24 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-lime-200/30 rounded-full -ml-32 -mb-16 blur-3xl" />

            {/* 메인 로그인 박스 영역 (main 태그가 내용물을 감싸도록 수정) */}
            <main className="flex flex-1 items-center justify-center px-6 py-12 z-10">
                
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl shadow-lg p-8 md:p-10">
                        
                        {/* Logo */}
                       <LogoBrand logo={logo}></LogoBrand>

                        <form onSubmit={handleSubmit(handleLogin)} className="space-y-6">
                            <div className="mt-5">
                                <label className="block text-s font-bold mb-2">Email</label>
                                <input
                                    type="text"
                                    // placeholder="Email 형식으로 입력해 주십시오."
                                    {...register("email", {required: "이메일을 입력해주세요."})}
                                    className="w-full px-4 py-3 rounded-r 
                                bg-slate-100 focus:outline-none focus:ring-2 focus:ring-green-400">
                                </input>
                            </div>

                            <div>
                                <label className="block text-s font-bold mb-2">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        {...register("password", {
                                            required: "비밀번호를 입력해주세요.",
                                            minLength: { value: 8, message: "최소 8자 이상 입력해주세요." }
                                        })}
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
                            <div className="flex justify-between items-center text-sm">
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" />Remember me
                                </label>
                                <a href="#" className="text-green-700 font-semibold">비밀번호를 잊어버리셨나요??</a>
                            </div>

                            <button
                                type="submit"
                                // onClick={() => navigate('/')}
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
                            <button 
                            onClick={handleKakaoLogin}
                            className="border rounded-lg py-3 bg-yellow-300 hover:brightness-90">
                                KAKAO
                            </button>
                            <button
                            onClick={handleGoogleLogin} 
                            className="border rounded-lg py-3 bg-white hover:bg-slate-100">
                                GOOGLE
                            </button>
                        </div>
                    
                        
                        <div className="mt-8 text-center text-sm">
                            HIT3에 가입해주세요!!!
                            <Link to="/register" className="ml-1 text-green-900 font-bold">회원가입</Link>
                        </div>

                    </div>
                </div>
            </main>

        </div>
    );
};
export default LoginPage;
