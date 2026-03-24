// src/components/auth/LoginForm.jsx
import { useForm } from "react-hook-form";
import LabelTextInput from "@/components/common/input/LabelTextInput";
import { LockClosedIcon } from "@heroicons/react/24/outline";
import { Icons } from "@/components/team";
import { useState } from "react";
import useAuthMove from "../../hooks/navigate/useAuthMove";
import { loginActions, loginSelectors } from "../../store"

const LoginForm = ({onSubmit}) => {
    const { moveToAdminLogin } = useAuthMove();
    const isSigning = loginSelectors.useSigning();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setError: setFormError,
        clearErrors,
    } = useForm({
        mode: "onChange",
        defaultValues: {
            email: "",
            password: "",
        },
    });

    return (
        <div className="w-full bg-dark-surface rounded-xl shadow-2xl p-8 animate-fade-in-up">
            {/* Logo/Title */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                    <LockClosedIcon className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">
                    관리자 로그인
                </h1>
            </div>
            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Email Input */}
                <LabelTextInput
                    label="이메일"
                    type="email"
                    placeholder="example@email.com"
                    required
                    error={errors.email?.message}
                    {...register("email", {
                        required: "이메일을 입력해주세요",
                        pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "올바른 이메일 형식이 아닙니다",
                        },
                    })}
                />

                {/* Password Input */}
                <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        비밀번호
                        <span className="text-primary">*</span>
                    </label>
                    <input
                        type="password"
                        placeholder="비밀번호 (8자 이상)"
                        autoComplete="current-password"
                        className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white placeholder-gray-500 outline-none transition-all ${
                            errors.password
                                ? "border-red-500/50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                                : "border-dark-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                        }`}
                        {...register("password", {
                            required: "비밀번호를 입력해주세요",
                            minLength: {
                                value: 8,
                                message: "비밀번호는 8자 이상이어야 합니다",
                            },
                        })}
                    />
                    {errors.password && (
                        <p className="mt-1 text-sm text-red-400">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSigning || isSubmitting}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 mt-6 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSigning || isSubmitting ? (
                        <>
                            <Icons.loading />
                            <span>로그인 중...</span>
                        </>
                    ) : (
                        <span>로그인</span>
                    )}
                </button>
            </form>
        </div>
    );
};

export default LoginForm;
