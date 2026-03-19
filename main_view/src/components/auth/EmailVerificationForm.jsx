import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { HiMail } from 'react-icons/hi';
import { verifyAuthCode } from '../../lib/validation';
import AuthTimer from './AuthTimer';
import ResendButton from './ResendButton';

/**
 * EmailVerificationForm Component - Step 3-Email of authentication flow
 * Handles 6-digit verification code input for email
 */
const EmailVerificationForm = ({
    email,
    code,
    onCodeChange,
    onSubmit,
    onResend,
    error = '',
}) => {
    const [localCode, setLocalCode] = useState(code || '');
    const [inputError, setInputError] = useState(error);
    const [isTimerExpired, setIsTimerExpired] = useState(false);
    const inputRefs = useRef(Array(6).fill(null));

    // Handle single digit input for better UX
    const handleDigitChange = (index, value) => {
        // Only allow numbers
        if (!/^\d*$/.test(value)) return;

        const newCode = localCode.split('');
        newCode[index] = value;
        setLocalCode(newCode.join(''));

        // Clear error when user starts typing
        if (inputError) {
            setInputError('');
        }

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        // Notify parent when code is complete
        if (index === 5 && value) {
            const completeCode = [...newCode.slice(0, index), value].join('');
            onCodeChange(completeCode);
        }
    };

    // Handle keydown for backspace navigation
    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !localCode[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    // Handle paste event
    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').trim();

        // Check if pasted content is 6 digits
        if (/^\d{6}$/.test(pastedData)) {
            setLocalCode(pastedData);
            onCodeChange(pastedData);
            inputRefs.current[5]?.focus();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate code
        const validationError = verifyAuthCode(localCode);
        if (validationError) {
            setInputError(validationError);
            return;
        }

        if (isTimerExpired) {
            setInputError('인증 시간이 만료되었습니다. 재발송해주세요.');
            return;
        }

        setInputError('');
        onSubmit();
    };

    const handleResend = async () => {
        await onResend();
        setIsTimerExpired(false);
        setLocalCode('');
        inputRefs.current[0]?.focus();
    };

    const handleTimerExpire = () => {
        setIsTimerExpired(true);
    };

    // Focus first input on mount
    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    return (
        <form onSubmit={handleSubmit} className="w-full">
            <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <HiMail className="text-primary" size={32} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                    이메일 인증
                </h3>
                <p className="text-sm text-gray-400">
                    {email}로 전송된 인증 코드 6자리를 입력해주세요.
                </p>
            </div>

            {/* Timer */}
            <div className="flex justify-center mb-6">
                <AuthTimer
                    initialMinutes={5}
                    onExpire={handleTimerExpire}
                />
            </div>

            {/* Code Input */}
            <div className="flex justify-center gap-2 mb-6">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                    <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={localCode[index] || ''}
                        onChange={(e) => handleDigitChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        className={`w-12 h-14 text-center text-2xl font-bold bg-white/5 border rounded-lg text-white focus:ring-2 outline-none transition-all ${
                            inputError || isTimerExpired
                                ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                                : 'border-gray-700 focus:border-primary focus:ring-primary/20'
                        }`}
                    />
                ))}
            </div>

            {inputError && (
                <p className="text-center text-sm text-red-400 mb-4">
                    {inputError}
                </p>
            )}

            {/* Resend Button */}
            <div className="text-center mb-6">
                <ResendButton
                    onResend={handleResend}
                    disabled={!isTimerExpired}
                />
            </div>

            <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                disabled={localCode.length !== 6 || isTimerExpired}
            >
                인증 확인
            </button>
        </form>
    );
};

EmailVerificationForm.propTypes = {
    email: PropTypes.string.isRequired,
    code: PropTypes.string,
    onCodeChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onResend: PropTypes.func.isRequired,
    error: PropTypes.string,
};

EmailVerificationForm.defaultProps = {
    code: '',
    error: '',
};

export default EmailVerificationForm;
