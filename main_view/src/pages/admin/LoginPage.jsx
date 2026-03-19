import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiLockClosed } from 'react-icons/hi';
import {
    EmailLoginForm,
    AuthMethodSelector,
    EmailVerificationForm,
    PhoneVerificationForm,
} from '../../components/auth';
import { mockAuthApi } from '../../services/authApi';
import { AUTH_STEPS, AUTH_STEP_LIST, AUTH_METHODS } from '../../config/auth';

/**
 * LoginPage - Admin authentication with 2FA
 * Flow: Email → Method Selection → Verification (Email/Phone) → Dashboard
 */
const LoginPage = () => {
    const navigate = useNavigate();

    // Step state
    const [currentStep, setCurrentStep] = useState(AUTH_STEPS.EMAIL);
    const [isLoading, setIsLoading] = useState(false);

    // Form data
    const [email, setEmail] = useState('');
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [authCode, setAuthCode] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');

    // Error states
    const [errors, setErrors] = useState({});

    // Progress dots for visual feedback
    const getCurrentStepIndex = () => AUTH_STEP_LIST.indexOf(currentStep);

    // Step transition handlers
    const handleEmailSubmit = () => {
        setCurrentStep(AUTH_STEPS.METHOD_SELECT);
    };

    const handleMethodSelect = async (method) => {
        setSelectedMethod(method);

        if (method === AUTH_METHODS.EMAIL) {
            setIsLoading(true);
            try {
                await mockAuthApi.sendEmailCode(email);
                setCurrentStep(AUTH_STEPS.EMAIL_AUTH);
            } catch (error) {
                setErrors({ submit: '인증 코드 발송에 실패했습니다.' });
            } finally {
                setIsLoading(false);
            }
        } else {
            setCurrentStep(AUTH_STEPS.PHONE_AUTH);
        }
    };

    const handleEmailResend = async () => {
        setIsLoading(true);
        try {
            await mockAuthApi.sendEmailCode(email);
            console.log('[Mock] Email code resent');
        } catch (error) {
            setErrors({ submit: '재발송에 실패했습니다.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handlePhoneResend = async () => {
        setIsLoading(true);
        try {
            await mockAuthApi.sendSmsCode(phoneNumber);
            console.log('[Mock] SMS code resent');
        } catch (error) {
            setErrors({ submit: '재발송에 실패했습니다.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailVerify = async () => {
        setIsLoading(true);
        try {
            const result = await mockAuthApi.verifyEmailCode(email, authCode);
            if (result.success) {
                // Authentication successful - navigate to dashboard
                navigate('/admin/dashboard', { replace: true });
            } else {
                setErrors({ authCode: '인증 코드가 올바르지 않습니다.' });
            }
        } catch (error) {
            setErrors({ submit: '인증에 실패했습니다.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handlePhoneVerify = async () => {
        setIsLoading(true);
        try {
            const result = await mockAuthApi.verifyPhoneCode(phoneNumber, authCode);
            if (result.success) {
                // Authentication successful - navigate to dashboard
                navigate('/admin/dashboard', { replace: true });
            } else {
                setErrors({ authCode: '인증 코드가 올바르지 않습니다.' });
            }
        } catch (error) {
            setErrors({ submit: '인증에 실패했습니다.' });
        } finally {
            setIsLoading(false);
        }
    };

    // Go back to previous step
    const goBack = () => {
        const stepIndex = getCurrentStepIndex();
        if (stepIndex > 0) {
            setCurrentStep(AUTH_STEP_LIST[stepIndex - 1]);
        }
    };

    // Reset form
    const resetForm = useCallback(() => {
        setCurrentStep(AUTH_STEPS.EMAIL);
        setEmail('');
        setSelectedMethod(null);
        setAuthCode('');
        setPhoneNumber('');
        setErrors({});
        setIsLoading(false);
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo/Title */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                        <HiLockClosed className="text-primary" size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">
                        관리자 로그인
                    </h1>
                    <p className="text-gray-400 text-sm">
                        안전한 인증을 위해 2단계 인증을 진행합니다.
                    </p>
                </div>

                {/* Progress Indicator */}
                <div className="flex justify-center items-center gap-2 mb-8">
                    {AUTH_STEP_LIST.map((step, index) => (
                        <div
                            key={step}
                            className={`flex items-center ${
                                index < AUTH_STEP_LIST.length - 1 ? 'flex-1' : ''
                            }`}
                        >
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                                    index <= getCurrentStepIndex()
                                        ? 'bg-primary text-white'
                                        : 'bg-gray-700 text-gray-400'
                                }`}
                            >
                                {index + 1}
                            </div>
                            {index < AUTH_STEP_LIST.length - 1 && (
                                <div
                                    className={`flex-1 h-0.5 mx-1 transition-all ${
                                        index < getCurrentStepIndex()
                                            ? 'bg-primary'
                                            : 'bg-gray-700'
                                    }`}
                                />
                            )}
                        </div>
                    ))}
                </div>

                {/* Card Container */}
                <div className="bg-white/5 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 shadow-xl">
                    {/* Error Message */}
                    {errors.submit && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
                            <p className="text-red-400 text-sm text-center">
                                {errors.submit}
                            </p>
                        </div>
                    )}

                    {/* Step Content */}
                    {currentStep === AUTH_STEPS.EMAIL && (
                        <EmailLoginForm
                            email={email}
                            onChange={setEmail}
                            onSubmit={handleEmailSubmit}
                            initialError={errors.email}
                        />
                    )}

                    {currentStep === AUTH_STEPS.METHOD_SELECT && (
                        <AuthMethodSelector
                            selectedEmail={email}
                            onSelect={handleMethodSelect}
                        />
                    )}

                    {currentStep === AUTH_STEPS.EMAIL_AUTH && (
                        <EmailVerificationForm
                            email={email}
                            code={authCode}
                            onCodeChange={setAuthCode}
                            onSubmit={handleEmailVerify}
                            onResend={handleEmailResend}
                            error={errors.authCode}
                        />
                    )}

                    {currentStep === AUTH_STEPS.PHONE_AUTH && (
                        <PhoneVerificationForm
                            phoneNumber={phoneNumber}
                            code={authCode}
                            onPhoneChange={setPhoneNumber}
                            onCodeChange={setAuthCode}
                            onSubmit={handlePhoneVerify}
                            onResend={handlePhoneResend}
                            phoneError={errors.phone}
                            codeError={errors.authCode}
                        />
                    )}

                    {/* Back Button (except for first step) */}
                    {currentStep !== AUTH_STEPS.EMAIL && currentStep !== AUTH_STEPS.METHOD_SELECT && (
                        <button
                            type="button"
                            onClick={goBack}
                            disabled={isLoading}
                            className="w-full mt-4 text-gray-400 hover:text-white text-sm font-medium transition-colors disabled:opacity-50"
                        >
                            ← 이전 단계
                        </button>
                    )}

                    {/* Reset Button (only on method-select) */}
                    {currentStep === AUTH_STEPS.METHOD_SELECT && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="w-full mt-4 text-gray-400 hover:text-white text-sm font-medium transition-colors"
                        >
                            처음부터 다시 시작
                        </button>
                    )}
                </div>

                {/* Loading Overlay */}
                {isLoading && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-gray-800 rounded-lg p-6 flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                            <span className="text-white">처리 중...</span>
                        </div>
                    </div>
                )}

                {/* Footer Info */}
                <div className="text-center mt-6 text-xs text-gray-500">
                    <p>테스트용 인증 코드: <span className="text-primary font-mono">123456</span></p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
