import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import DashboardCard from './DashboardCard';
import ImageView from '@/components/common/ImageView';

const MatchScheduleCard = ({ matches: schedules = [], title = '다가오는 매치' }) => {
    const navigate = useNavigate();

    const handleMatchClick = (scheduleId) => {
        navigate(`/admin/schedules/${scheduleId}`);
    };
    const getMatchStatusColor = (status) => {
        switch (status) {
            case 'playBefore': return 'from-blue-500/20 to-blue-600/20 border-blue-500/30';
            case 'playing': return 'from-emerald-500/20 to-emerald-600/20 border-emerald-500/30';
            case 'endPlaying': return 'from-gray-500/20 to-gray-600/20 border-gray-500/30';
            case 'cancel': return 'from-red-500/20 to-red-600/20 border-red-500/30';
            default: return 'from-dark-bg/50 to-dark-bg/50 border-dark-border/50';
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'playBefore': return <span className="text-xs text-blue-400 font-semibold">예정</span>;
            case 'playing': return <span className="text-xs text-emerald-400 font-semibold animate-pulse">진행중</span>;
            case 'endPlaying': return <span className="text-xs text-gray-400 font-semibold">종료</span>;
            case 'cancel': return <span className="text-xs text-red-400 font-semibold">취소</span>;
            default: return null;
        }
    };

    return (
        <DashboardCard accentColor="primary">
            {/* Subtle grid pattern */}
            <div className="absolute inset-0 opacity-5 -z-10">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="schedule-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                            <circle cx="1" cy="1" r="1" fill="currentColor" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#schedule-grid)" />
                </svg>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-lg" />
                        <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary-hover/20 border border-primary/30 flex items-center justify-center">
                            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">{title}</h3>
                        <p className="text-xs text-gray-500">다가오는 경기 일정</p>
                    </div>
                </div>

                <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 border border-primary/30">
                    <span className="text-sm font-bold text-primary">{schedules.length}</span>
                    <span className="text-xs text-gray-400">경기</span>
                </div>
            </div>

            {/* Match list */}
            <div className="space-y-3">
                {schedules.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                        <svg className="w-12 h-12 mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-sm">예정된 경기가 없습니다</p>
                    </div>
                ) : (
                    schedules.slice(0, 4).map((schedule) => (
                        <div
                            key={schedule.id}
                            onClick={() => handleMatchClick(schedule.id)}
                            className={`group/item relative overflow-hidden rounded-xl bg-gradient-to-r ${getMatchStatusColor(schedule.status)} border cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/10`}
                        >
                            {/* Hover glow effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover/item:opacity-100 transition-opacity duration-300" />

                            <div className="relative p-4">
                                <div className="flex items-center justify-between">
                                    {/* Date and time */}
                                    <div className="flex items-center gap-2">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-gray-400">
                                                {format(new Date(schedule.matchDate), 'MM월 dd日 (E)', { locale: ko })}
                                            </span>
                                            <span className="text-sm font-semibold text-white">
                                                {format(new Date(schedule.matchDate), 'HH:mm')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Teams */}
                                    <div className="flex-1 flex items-center justify-center gap-3">
                                        <div className="flex items-center gap-2">
                                            {schedule.match.homeTeam?.logo && (
                                                <ImageView
                                                    image={schedule.match.homeTeam.logo}
                                                    alt={schedule.match.homeTeam.name}
                                                    byURL={true}
                                                    className="w-8 h-6 rounded object-contains"
                                                />
                                            )}
                                            <span className="text-sm font-semibold text-white">{schedule.match.homeTeam?.name || '홈팀'}</span>
                                        </div>
                                        <span className="text-xs text-gray-500 font-bold px-2">VS</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-semibold text-white">{schedule.match.awayTeam?.name || '어웨이팀'}</span>
                                            {schedule.match.awayTeam?.logo && (
                                                <ImageView
                                                    image={schedule.match.awayTeam.logo}
                                                    alt={schedule.match.awayTeam.name}
                                                    byURL={true}
                                                    className="w-8 h-6 rounded object-contains"
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* Status badge */}
                                    <div className="flex items-center gap-2">
                                        {getStatusBadge(schedule.status)}
                                        <svg className="w-4 h-4 text-gray-500 group-hover/item:text-primary group-hover/item:translate-x-1 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>

                                {/* Stadium info */}
                                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <span>{schedule.match.stadium?.name || '경기장 미정'}</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* View all link */}
            {schedules.length > 3 && (
                <button
                    onClick={() => navigate('/admin/schedules')}
                    className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-dark-bg/50 hover:bg-dark-bg text-sm text-gray-400 hover:text-primary transition-all duration-300 group/link cursor-pointer"
                >
                    <span>모든 일정 보기</span>
                    <svg className="w-4 h-4 group-hover/link:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            )}
        </DashboardCard>
    );
};

MatchScheduleCard.propTypes = {
    matches: PropTypes.array,
    title: PropTypes.string,
};

export default MatchScheduleCard;
