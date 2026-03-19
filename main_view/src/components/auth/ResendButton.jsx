import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * ResendButton Component - Button to resend verification code
 * Includes cooldown period to prevent spam
 */
const ResendButton = ({
    onResend,
    cooldownSeconds = 60,
    disabled = false,
    className = '',
}) => {
    const [remainingCooldown, setRemainingCooldown] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const intervalRef = useRef(null);

    const handleResend = async () => {
        if (remainingCooldown > 0 || isLoading || disabled) {
            return;
        }

        setIsLoading(true);

        try {
            await onResend();

            // Start cooldown after successful resend
            setRemainingCooldown(cooldownSeconds);

            // Countdown interval
            intervalRef.current = setInterval(() => {
                setRemainingCooldown((prev) => {
                    if (prev <= 1) {
                        // Clear interval when cooldown reaches 0
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                            intervalRef.current = null;
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch (error) {
            console.error('Resend failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Cleanup interval on unmount
    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    const isDisabled = disabled || remainingCooldown > 0 || isLoading;

    return (
        <button
            type="button"
            onClick={handleResend}
            disabled={isDisabled}
            className={`text-sm font-medium transition-colors duration-300 ${
                isDisabled
                    ? 'text-gray-600 cursor-not-allowed'
                    : 'text-primary hover:text-primary-hover underline'
            } ${className}`}
        >
            {isLoading ? (
                '발송 중...'
            ) : remainingCooldown > 0 ? (
                `${remainingCooldown}초 후 재발송`
            ) : (
                '인증 코드 재발송'
            )}
        </button>
    );
};

ResendButton.propTypes = {
    onResend: PropTypes.func.isRequired,
    cooldownSeconds: PropTypes.number,
    disabled: PropTypes.bool,
    className: PropTypes.string,
};

ResendButton.defaultProps = {
    cooldownSeconds: 60,
    disabled: false,
    className: '',
};

export default ResendButton;
