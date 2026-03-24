import { useState, useEffect } from 'react';
import { EnvelopeIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { Icons } from '@/components';
import { loginActions, loginSelectors } from '@/store';

/**
 * CheckEmail - 2FA 이메일 인증 안내 컴포넌트
 * Enhanced with cyber-industrial aesthetic
 */
const CheckEmail = ({ email = '' }) => {
    const isSigning = loginSelectors.useSigning();

    const [timeLeft, setTimeLeft] = useState(300);

    useEffect(() => {
        const timer = timeLeft > 0 && setInterval(() => {
            setTimeLeft(t => t - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleResend = async () => {
        if (timeLeft > 0 || isSigning) return;
        try {
            await loginActions.adminLogin({ email });
            setTimeLeft(60);
        } catch (err) {
            console.log(err);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="admin-login-check-email">
            {/* Animated icon */}
            <div className="admin-login-check-icon-wrapper">
                <div className="admin-login-check-icon-ring" />
                <EnvelopeIcon className="admin-login-check-icon" />
                {/* Flying envelope animation */}
                <div className="admin-login-check-envelope-fly">
                    <PaperAirplaneIcon />
                </div>
            </div>

            {/* Title */}
            <div className="admin-login-check-header">
                <h1 className="admin-login-check-title">
                    이메일을 확인해주세요
                </h1>
                <p className="admin-login-check-subtitle">
                    로그인 링크가 발송되었습니다
                </p>
            </div>

            {/* Email Display Card */}
            <div className="admin-login-check-email-card">
                <div className="admin-login-check-email-label">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>이메일 주소</span>
                </div>
                <p className="admin-login-check-email-value">{email}</p>
            </div>

            {/* Instructions */}
            <div className="admin-login-check-instructions">
                <p className="admin-login-check-instruction-text">
                    이메일로 전송된 로그인 링크를 클릭하세요.
                </p>
                <p className="admin-login-check-instruction-note">
                    * 링크는 5분 후 만료됩니다
                </p>
            </div>

            {/* Progress bar */}
            <div className="admin-login-check-progress">
                <div
                    className="admin-login-check-progress-bar"
                    style={{ width: `${((300 - timeLeft) / 300) * 100}%` }}
                />
            </div>

            {/* Resend Button */}
            <button
                onClick={handleResend}
                disabled={timeLeft > 0 || isSigning}
                className="admin-login-check-resend-btn"
            >
                {isSigning ? (
                    <>
                        <Icons.loading />
                        <span>전송 중...</span>
                    </>
                ) : timeLeft > 0 ? (
                    <>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{formatTime(timeLeft)} 후 재전송 가능</span>
                    </>
                ) : (
                    <>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>이메일 재전송</span>
                    </>
                )}
            </button>

            {/* Help text */}
            <div className="admin-login-check-help">
                <p>이메일을 받지 못하셨나요?</p>
                <p>스팸 폴더를 확인하거나 재전송 버튼을 클릭하세요.</p>
            </div>
        </div>
    );
};

export default CheckEmail;
