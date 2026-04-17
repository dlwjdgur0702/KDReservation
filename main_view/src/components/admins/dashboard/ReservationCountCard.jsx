import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import DashboardCard from './DashboardCard';

const ReservationCountCard = ({ count, previousCount, label = '이번 달 예약' }) => {
    const [animatedCount, setAnimatedCount] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    // Calculate percentage change
    const percentChange = previousCount > 0
        ? ((count - previousCount) / previousCount * 100).toFixed(1)
        : 0;
    const isZero = parseFloat(percentChange) === 0;
    const isPositive = parseFloat(percentChange) > 0;

    // Animate count on mount
    useEffect(() => {
        setIsLoaded(true);
        const duration = 1000;
        const steps = 30;
        const stepDuration = duration / steps;
        const increment = count / steps;

        let current = 0;
        const timer = setInterval(() => {
            current += increment;
            if (current >= count) {
                setAnimatedCount(count);
                clearInterval(timer);
            } else {
                setAnimatedCount(Math.floor(current));
            }
        }, stepDuration);

        return () => clearInterval(timer);
    }, [count]);

    return (
        <DashboardCard accentColor="emerald">
            {/* Header with icon */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                    <div className="relative">
                        <div className="absolute inset-0 bg-emerald-500/20 blur-lg rounded-lg animate-pulse" />
                        <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
                            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">{label}</p>
                    </div>
                </div>

                {/* Trend indicator */}
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md ${
                    isZero
                        ? 'bg-gray-500/20 text-gray-400'
                        : isPositive
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/20 text-red-400'
                } transition-all duration-300 ${isLoaded ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
                    {!isZero && (
                        <svg className={`w-3 h-3 transition-transform duration-300 ${isPositive ? 'rotate-0' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                        </svg>
                    )}
                    <span className="text-xs font-bold">{Math.abs(percentChange)}%</span>
                </div>
            </div>

            {/* Spacer for consistent height */}
            <div className="flex-1" />

            {/* Main count display */}
            <div className="mb-3">
                <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="text-3xl font-black text-white tracking-tight tabular-nums">
                        {animatedCount.toLocaleString()}
                    </span>
                    <span className="text-sm text-gray-500 font-medium">건</span>
                </div>

                {/* Progress bar */}
                <div className="relative h-1 bg-dark-bg/50 rounded-full overflow-hidden">
                    <div
                        className={`absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-1000 ease-out ${isLoaded ? 'w-full' : 'w-0'}`}
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                </div>
            </div>

            {/* Previous count comparison */}
            {previousCount > 0 && (
                <p className="text-xs text-gray-500">
                    지난달 <span className="text-gray-400 font-medium">{previousCount.toLocaleString()}건</span>
                </p>
            )}
        </DashboardCard>
    );
};

ReservationCountCard.propTypes = {
    count: PropTypes.number,
    previousCount: PropTypes.number,
    label: PropTypes.string,
};

export default ReservationCountCard;
