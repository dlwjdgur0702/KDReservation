import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { HiDevicePhoneMobile } from 'react-icons/hi';
import { validatePhone, verifyAuthCode, formatPhoneNumber } from '../../lib/validation';
import AuthTimer from './AuthTimer';
import ResendButton from './ResendButton';

/**
 * PhoneVerificationForm Component - Step 3-Phone of authentication flow
 * Handles phone number input and 6-digit verification code
 */
const PhoneVerificationForm = ({
    phoneNumber,
    code,
    onPhoneChange,
    onCodeChange,
    onSubmit,
    onResend,
    phoneError = '',
    codeError = '',
}) => {
    const [localPhone, setLocalPhone] = useState(phoneNumber || '');
    const [localCode, setLocalCode] = useState(code || '');
    const [inputPhoneError, setInputPhoneError] = useState(phoneError);
    const [inputCodeError, setInputCodeError] = useState(codeError);
    const [showCodeInput, setShowCodeInput] = useState(false);
    const [isTimerExpired, setIsTimerExpired] = useState(false);
    const codeInputRefs = useRef(Array(6).fill(null));

    // Format phone number as user types
    const handlePhoneChange = (value) => {
        // Remove all non-digit characters
        const digitsOnly = value.replace(/\D/g, '');

        // Limit to 11 digits
        const trimmed = digitsOnly.slice(0, 11);

        // Format as user types
        let formatted = trimmed;
        if (trimmed.length > 3) {
            if (trimmed.length <= 7) {
                formatted = `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;
            } else {
                formatted = `${trimmed.slice(0, 3)}-${trimmed.slice(3, 7)}-${trimmed.slice(7)}`;
            }
        }

        setLocalPhone(formatted);

        // Clear error when user starts typing
        if (inputPhoneError) {
            setInputPhoneError('');
        }
    };

    // Handle phone number submit
    const handlePhoneSubmit = (e) => {
        e.preventDefault();

        // Validate phone number
        const validationError = validatePhone(localPhone);
        if (validationError) {
            setInputPhoneError(validationError);
            return;
        }

        setInputPhoneError('');
        onPhoneChange(localPhone);
        setShowCodeInput(true);

        // Trigger resend (send SMS) when phone is confirmed
        onResend();

        // Focus first code input
        setTimeout(() => {
            codeInputRefs.current[0]?.focus();
        }, 100);
    };

    // Handle single digit code input
    const handleDigitChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;

        const newCode = localCode.split('');
        newCode[index] = value;
        setLocalCode(newCode.join(''));

        if (inputCodeError) {
            setInputCodeError('');
        }

        if (value && index < 5) {
            codeInputRefs.current[index + 1]?.focus();
        }

        if (index === 5 && value) {
            const completeCode = [...newCode.slice(0, index), value].join('');
            onCodeChange(completeCode);
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !localCode[index] && index > 0) {
            codeInputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').trim();

        if (/^\d{6}$/.test(pastedData)) {
            setLocalCode(pastedData);
            onCodeChange(pastedData);
            codeInputRefs.current[5]?.focus();
        }
    };

    const handleCodeSubmit = (e) => {
        e.preventDefault();

        const validationError = verifyAuthCode(localCode);
        if (validationError) {
            setInputCodeError(validationError);
            return;
        }

        if (isTimerExpired) {
            setInputCodeError('인증 시간이 만료되었습니다. 재발송해주세요.');
            return;
        }

        setInputCodeError('');
        onSubmit();
    };

    const handleResend = async () => {
        await onResend();
        setIsTimerExpired(false);
        setLocalCode('');
        codeInputRefs.current[0]?.focus();
    };

    const handleTimerExpire = () => {
        setIsTimerExpired(true);
    };

    return (
        <form onSubmit={showCodeInput ? handleCodeSubmit : handlePhoneSubmit} className="w-full">
            <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 mb-4">
                    <HiDevicePhoneMobile className="text-green-400" size={32} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                    휴대폰 인증
                </h3>
                <p className="text-sm text-gray-400">
                    {showCodeInput
                        ? `${localPhone}으로 전송된 인증 코드 6자리를 입력해주세요.`
                        : '휴대폰 번호를 입력해주세요.'}
                </p>
            </div>

            {!showCodeInput ? (
                // Phone Number Input
                <div className="mb-6">
                    <input
                        type="tel"
                        value={localPhone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="010-1234-5678"
                        maxLength={13}
                        className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white text-center text-lg tracking-widest placeholder-gray-500 focus:ring-2 outline-none transition-all ${
                            inputPhoneError
                                ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                                : 'border-gray-700 focus:border-primary focus:ring-primary/20'
                        }`}
                    />
                    {inputPhoneError && (
                        <p className="mt-2 text-sm text-red-400 text-center">
                            {inputPhoneError}
                        </p>
                    )}
                </div>
            ) : (
                // Verification Code Input
                <>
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
                                ref={(el) => (codeInputRefs.current[index] = el)}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={localCode[index] || ''}
                                onChange={(e) => handleDigitChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                onPaste={handlePaste}
                                className={`w-12 h-14 text-center text-2xl font-bold bg-white/5 border rounded-lg text-white focus:ring-2 outline-none transition-all ${
                                    inputCodeError || isTimerExpired
                                        ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                                        : 'border-gray-700 focus:border-primary focus:ring-primary/20'
                                }`}
                            />
                        ))}
                    </div>

                    {(inputCodeError || isTimerExpired) && (
                        <p className="text-center text-sm text-red-400 mb-4">
                            {inputCodeError || (isTimerExpired && '인증 시간이 만료되었습니다. 재발송해주세요.')}
                        </p>
                    )}

                    {/* Resend Button */}
                    <div className="text-center mb-6">
                        <ResendButton
                            onResend={handleResend}
                            disabled={!isTimerExpired}
                        />
                    </div>
                </>
            )}

            {/* Submit Button */}
            <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                disabled={showCodeInput && (localCode.length !== 6 || isTimerExpired)}
            >
                {showCodeInput ? '인증 확인' : '인증 코드 발송'}
            </button>

            {/* Back Button */}
            {showCodeInput && (
                <button
                    type="button"
                    onClick={() => {
                        setShowCodeInput(false);
                        setLocalCode('');
                        setInputCodeError('');
                    }}
                    className="w-full mt-3 text-gray-400 hover:text-white text-sm font-medium transition-colors"
                >
                    휴대폰 번호 변경
                </button>
            )}
        </form>
    );
};

PhoneVerificationForm.propTypes = {
    phoneNumber: PropTypes.string,
    code: PropTypes.string,
    onPhoneChange: PropTypes.func.isRequired,
    onCodeChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onResend: PropTypes.func.isRequired,
    phoneError: PropTypes.string,
    codeError: PropTypes.string,
};

PhoneVerificationForm.defaultProps = {
    phoneNumber: '',
    code: '',
    phoneError: '',
    codeError: '',
};

export default PhoneVerificationForm;
