// src/components/auth/LoginForm.jsx
import { useForm } from "react-hook-form";
import LabelTextInput from "@/components/common/input/LabelTextInput";
import { LockClosedIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { ErrorMessage, Icons } from "@/components/common";

import useAuthMove from "../../hooks/navigate/useAuthMove";
import { loginSelectors } from "../../store"

/**
 * LoginForm - Admin login form component
 * Enhanced with cyber-industrial aesthetic
 */
const LoginForm = ({onSubmit}) => {
    const { moveToAdminLogin } = useAuthMove();
    const isSigning = loginSelectors.useSigning();
    const error = loginSelectors.useError();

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
        <div className="admin-login-form">
            {/* Header Section */}
            <div className="admin-login-header">
                {/* Icon with animated ring */}
                <div className="admin-login-icon-wrapper">
                    <div className="admin-login-icon-ring" />
                    <ShieldCheckIcon className="admin-login-icon" />
                </div>

                {/* Title */}
                <h1 className="admin-login-title">
                    관리자 로그인
                </h1>
                <p className="admin-login-subtitle">
                    KD Reservation 관리자 시스템
                </p>
            </div>
            {   error && <ErrorMessage message={error} /> }
            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="admin-login-form-element">
                {/* Email Input */}
                <div className="admin-login-input-group">
                    <LabelTextInput
                        label="이메일"
                        type="email"
                        placeholder="admin@kdreservation.com"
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
                </div>

                {/* Password Input */}
                <div className="admin-login-input-group">
                    <label className="admin-login-label">
                        비밀번호
                        <span className="admin-login-required">*</span>
                    </label>
                    <div className="admin-login-input-wrapper">
                        <LockClosedIcon className="admin-login-input-icon" />
                        <input
                            type="password"
                            placeholder="••••••••"
                            autoComplete="current-password"
                            className={`admin-login-input ${errors.password ? 'admin-login-input-error' : ''}`}
                            {...register("password", {
                                required: "비밀번호를 입력해주세요",
                                minLength: {
                                    value: 8,
                                    message: "비밀번호는 8자 이상이어야 합니다",
                                },
                            })}
                        />
                    </div>
                    {errors.password && (
                        <p className="admin-login-error-text">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                {/* Divider */}
                <div className="admin-login-divider">
                    <div className="admin-login-divider-line" />
                    <span className="admin-login-divider-text">SECURE ACCESS</span>
                    <div className="admin-login-divider-line" />
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSigning || isSubmitting}
                    className="admin-login-submit-btn"
                >
                    <span className="admin-login-submit-text">
                        {isSigning || isSubmitting ? '로그인 중...' : '로그인'}
                    </span>
                    {isSigning || isSubmitting ? (
                        <Icons.loading />
                    ) : (
                        <svg className="admin-login-submit-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                    )}
                </button>
            </form>

            {/* Security badge */}
            <div className="admin-login-security-badge">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>256-bit SSL Encrypted</span>
            </div>
        </div>
    );
};

export default LoginForm;
