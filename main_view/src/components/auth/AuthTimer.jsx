import { useState, useEffect, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';

/**
 * AuthTimer Component - Countdown timer for verification code
 * Displays remaining time in MM:SS format
 */
const AuthTimer = ({ initialMinutes = 5, onExpire, className = '' }) => {
    const initialSeconds = initialMinutes * 60;
    const [remainingTime, setRemainingTime] = useState(initialSeconds);
    const [isExpired, setIsExpired] = useState(false);
    const timerRef = useRef(null);

    // Format time as MM:SS - memoized to prevent recreation
    const formatTime = useCallback((seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }, []);

    // Reset timer to initial value
    const reset = useCallback(() => {
        setRemainingTime(initialSeconds);
        setIsExpired(false);
    }, [initialSeconds]);

    // Countdown effect
    useEffect(() => {
        if (isExpired) return;

        timerRef.current = setInterval(() => {
            setRemainingTime((prev) => {
                if (prev <= 1) {
                    setIsExpired(true);
                    if (timerRef.current) {
                        clearInterval(timerRef.current);
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [isExpired]);

    // Call onExpire callback when timer expires
    useEffect(() => {
        if (isExpired && onExpire) {
            onExpire();
        }
    }, [isExpired, onExpire]);

    // Calculate percentage for circular progress (optional visual enhancement)
    const percentage = (remainingTime / initialSeconds) * 100;
    const isLow = remainingTime < 60; // Less than 1 minute

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <svg className="w-16 h-16" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#374151"
                    strokeWidth="6"
                />
                {/* Progress circle */}
                <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={isLow ? '#EF4444' : '#10B981'}
                    strokeWidth="6"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - percentage / 100)}`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                    className="transition-all duration-1000"
                />
                {/* Time text */}
                <text
                    x="50"
                    y="55"
                    textAnchor="middle"
                    className={`text-lg font-bold ${isLow ? 'fill-red-400' : 'fill-white'}`}
                    style={{ fontSize: '16px' }}
                >
                    {formatTime(remainingTime)}
                </text>
            </svg>
            <div className="flex flex-col">
                <span className={`text-sm font-medium ${isLow ? 'text-red-400' : 'text-gray-300'}`}>
                    {isExpired ? '시간 만료' : '남은 시간'}
                </span>
                {!isExpired && (
                    <span className="text-xs text-gray-500">
                        {Math.ceil(remainingTime / 60)}분 {remainingTime % 60}초
                    </span>
                )}
            </div>
        </div>
    );
};

AuthTimer.propTypes = {
    initialMinutes: PropTypes.number,
    onExpire: PropTypes.func,
    className: PropTypes.string,
};

AuthTimer.defaultProps = {
    initialMinutes: 5,
    onExpire: null,
    className: '',
};

export default AuthTimer;
