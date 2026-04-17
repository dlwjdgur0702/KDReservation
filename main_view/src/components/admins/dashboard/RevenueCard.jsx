import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import DashboardCard from './DashboardCard';

const RevenueCard = ({ revenue, previousRevenue, currency = '원' }) => {
    const [animatedRevenue, setAnimatedRevenue] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    // Calculate percentage change
    const percentChange = previousRevenue > 0
        ? ((revenue - previousRevenue) / previousRevenue * 100).toFixed(1)
        : 0;
    const isZero = parseFloat(percentChange) === 0;
    const isPositive = parseFloat(percentChange) > 0;

    // Animate revenue on mount
    useEffect(() => {
        setIsLoaded(true);
        const duration = 1200;
        const steps = 40;
        const stepDuration = duration / steps;
        const increment = revenue / steps;

        let current = 0;
        const timer = setInterval(() => {
            current += increment;
            if (current >= revenue) {
                setAnimatedRevenue(revenue);
                clearInterval(timer);
            } else {
                setAnimatedRevenue(Math.floor(current));
            }
        }, stepDuration);

        return () => clearInterval(timer);
    }, [revenue]);

    // Format revenue with commas
    const formatRevenue = (value) => {
        if (value >= 100000000) {
            return `${(value / 100000000).toFixed(1)}억`;
        } else if (value >= 10000) {
            return `${(value / 10000).toFixed(0)}만`;
        }
        return value.toLocaleString();
    };

    return (
        <DashboardCard accentColor="amber">
            {/* Header with icon */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                    <div className="relative">
                        <div className="absolute inset-0 bg-amber-500/20 blur-lg rounded-lg animate-pulse" />
                        <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/20 border border-amber-500/30 flex items-center justify-center">
                            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">이번 달</p>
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

            {/* Main revenue display */}
            <div className="mb-3">
                <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="text-3xl font-black text-white tracking-tight tabular-nums">
                        {formatRevenue(animatedRevenue)}
                    </span>
                    <span className="text-sm text-gray-500 font-medium">{currency}</span>
                </div>

                {/* Progress bar with glow effect */}
                <div className="relative h-1 bg-dark-bg/50 rounded-full overflow-hidden">
                    <div
                        className={`absolute left-0 top-0 h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-amber-500/30 ${isLoaded ? 'w-full' : 'w-0'}`}
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                </div>
            </div>

            {/* Previous revenue comparison */}
            {previousRevenue > 0 && (
                <p className="text-xs text-gray-500">
                    지난달 <span className="text-gray-400 font-medium">{formatRevenue(previousRevenue)}{currency}</span>
                </p>
            )}
        </DashboardCard>
    );
};

RevenueCard.propTypes = {
    revenue: PropTypes.number,
    previousRevenue: PropTypes.number,
    currency: PropTypes.string,
};

export default RevenueCard;
