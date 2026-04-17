import PropTypes from 'prop-types';

/**
 * 대시보드 카드 공통 베이스 컴포넌트
 * 모든 대시보드 카드의 공통 스타일과 구조를 제공
 */
const DashboardCard = ({
    children,
    accentColor = 'primary', // primary, emerald, amber, blue
    size = 'default', // default, compact
    className = '',
    onClick,
}) => {
    // 색상별 클래스 매핑
    const colorClasses = {
        primary: {
            bg: 'bg-primary',
            gradient: 'from-primary to-primary-hover',
            border: 'border-primary/30',
            borderHover: 'group-hover:border-primary/30',
            glow: 'bg-primary/20',
        },
        emerald: {
            bg: 'bg-emerald-500',
            gradient: 'from-emerald-500 to-emerald-400',
            border: 'border-emerald-500/30',
            borderHover: 'group-hover:border-emerald-500/30',
            glow: 'bg-emerald-500/20',
        },
        amber: {
            bg: 'bg-amber-500',
            gradient: 'from-amber-500 to-amber-400',
            border: 'border-amber-500/30',
            borderHover: 'group-hover:border-amber-500/30',
            glow: 'bg-amber-500/20',
        },
        blue: {
            bg: 'bg-blue-500',
            gradient: 'from-blue-500 to-blue-400',
            border: 'border-blue-500/30',
            borderHover: 'group-hover:border-blue-500/30',
            glow: 'bg-blue-500/20',
        },
    };

    const colors = colorClasses[accentColor] || colorClasses.primary;

    // 사이즈별 패딩
    const paddingClasses = {
        default: 'p-6',
        compact: 'p-4',
    };

    return (
        <div className={`relative group overflow-hidden h-full ${className}`} onClick={onClick}>
            {/* Animated background */}
            <div className="absolute inset-0 bg-dark-surface/80 backdrop-blur-sm transition-all duration-500 rounded-2xl" />

            {/* Floating shapes background */}
            <div className="absolute inset-0 overflow-hidden opacity-10 rounded-2xl">
                <div className={`absolute -top-8 -right-8 w-32 h-32 ${colors.bg} rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700`} />
                <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-700 delay-100" />
            </div>

            {/* Content */}
            <div className={`relative ${paddingClasses[size]} h-full flex flex-col`}>
                {children}
            </div>

            {/* Border gradient on hover */}
            <div className={`absolute inset-0 rounded-2xl border-2 border-transparent ${colors.borderHover} transition-all duration-300 pointer-events-none`} />

            {/* Corner decorations */}
            <div className={`absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 ${colors.border} rounded-tl-xl`} />
            <div className={`absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 ${colors.border} rounded-br-xl`} />
        </div>
    );
};

DashboardCard.propTypes = {
    children: PropTypes.node.isRequired,
    accentColor: PropTypes.oneOf(['primary', 'emerald', 'amber', 'blue']),
    size: PropTypes.oneOf(['default', 'compact']),
    className: PropTypes.string,
    onClick: PropTypes.func,
};

export default DashboardCard;
