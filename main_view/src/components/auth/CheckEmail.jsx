import { useState, useEffect } from 'react';
import { EnvelopeIcon } from '@heroicons/react/24/outline';
import { Icons } from '@/components/team';
import { loginActions, loginSelectors } from '@/store';

/**
 * CheckEmail - 2FA 이메일 인증 안내 컴포넌트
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
        <div className="w-full bg-dark-surface rounded-xl shadow-2xl p-8 animate-fade-in-up">
            {/* Icon */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
                    <EnvelopeIcon className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">
                    이메일을 확인해주세요
                </h1>
                <p className="text-gray-400 text-sm">
                    로그인 링크가 발송되었습니다
                </p>
            </div>

            {/* Email Display */}
            <div className="bg-dark-bg/50 border border-dark-border rounded-xl p-4 mb-6 text-center">
                <p className="text-gray-400 text-sm mb-1">이메일 주소</p>
                <p className="text-white font-medium">{email}</p>
            </div>

            {/* Description */}
            <div className="text-center mb-8">
                <p className="text-gray-300 text-sm">
                    이메일로 전송된 로그인 링크를 클릭하세요.
                </p>
                <p className="text-gray-500 text-xs mt-2">
                    * 링크는 5분 후 만료됩니다
                </p>
            </div>

            {/* Resend Button */}
            <button
                onClick={handleResend}
                disabled={timeLeft > 0 || isSigning}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-gray-300 font-medium transition-all hover:border-primary hover:text-white disabled:opacity-50 disabled:cursor-not-allowed mb-4"
            >
                {isSigning ? (
                    <>
                        <Icons.loading />
                        <span>전송 중...</span>
                    </>
                ) : timeLeft > 0 ? (
                    <span>{formatTime(timeLeft)} 후 재전송 가능</span>
                ) : (
                    <span>이메일 재전송</span>
                )}
            </button>
        </div>
    );
};

export default CheckEmail;
