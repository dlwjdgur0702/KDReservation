import PropTypes from 'prop-types';

const MatchStatusBadge = ({ matchDate }) => {
    const getMatchStatus = (matchDate) => {
        const now = new Date();
        const match = new Date(matchDate);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const matchDay = new Date(match.getFullYear(), match.getMonth(), match.getDate());

        if (matchDay < today) {
            return {
                label: '종료',
                dotColor: 'bg-gray-400',
                className: 'bg-gray-500/15 text-gray-300 border-gray-500/30',
                icon: (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                )
            };
        }
        if (matchDay.getTime() === today.getTime()) {
            return {
                label: '진행중',
                dotColor: 'bg-primary',
                className: 'bg-primary/15 text-primary border-primary/30',
                icon: (
                    <svg className="w-3.5 h-3.5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                )
            };
        }
        return {
            label: '예정',
            dotColor: 'bg-blue-400',
            className: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
            icon: (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        };
    };

    if (!matchDate) return null;

    const status = getMatchStatus(matchDate);

    return (
        <span className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full border ${status.className} shadow-lg`}>
            <span className={`w-2 h-2 rounded-full ${status.dotColor} ${status.label === '진행중' ? 'animate-ping' : ''}`}></span>
            {status.icon}
            {status.label}
        </span>
    );
};

MatchStatusBadge.propTypes = {
    matchDate: PropTypes.string
};

export default MatchStatusBadge;
