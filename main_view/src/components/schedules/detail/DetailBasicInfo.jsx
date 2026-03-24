import PropTypes from 'prop-types';
import SectionCard from '../../team/SectionCard';
import MatchStatusBadge from './MatchStatusBadge';
import { formatDateTime } from '../../../utils/dateUtil';

const DetailBasicInfo = ({ schedule }) => {
    if (!schedule) return null;

    const getMatchTitle = (schedule) => {
        if (!schedule?.match) return '-';
        const homeTeam = schedule.match.homeTeam?.name || '홈팀';
        const awayTeam = schedule.match.awayTeam?.name || '어웨이팀';
        return `${homeTeam} vs ${awayTeam}`;
    };

    const homeTeam = schedule?.match?.homeTeam?.name || '-';
    const awayTeam = schedule?.match?.awayTeam?.name || '-';
    const stadium = schedule?.match?.stadium?.name || '-';
    const matchDate = schedule?.matchDate;

    return (
        <div className="space-y-6">
            {/* 경기 대전 카드 */}
            <SectionCard>
                <div className="flex flex-col items-center py-6">
                    {/* 상태 배지 */}
                    <div className="mb-6">
                        <MatchStatusBadge matchDate={matchDate} />
                    </div>

                    {/* VS 대전 레이아웃 */}
                    <div className="w-full flex items-center justify-center gap-4 md:gap-8">
                        {/* 홈 팀 */}
                        <div className="flex-1 max-w-[200px] text-center">
                            <div className="inline-flex flex-col items-center">
                                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border border-primary/30 mb-3 shadow-lg shadow-primary/10">
                                    <span className="text-2xl md:text-3xl font-bold text-primary">
                                        {homeTeam?.charAt(0) || 'H'}
                                    </span>
                                </div>
                                <p className="text-lg md:text-xl font-bold text-white">
                                    {homeTeam}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">홈</p>
                            </div>
                        </div>

                        {/* VS 구분선 */}
                        <div className="flex flex-col items-center px-2">
                            <div className="relative">
                                <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center border border-gray-600 shadow-lg">
                                    <span className="text-sm md:text-base font-bold text-gray-300">VS</span>
                                </div>
                                <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-primary/20 to-blue-500/20 blur-sm -z-10"></div>
                            </div>
                        </div>

                        {/* 어웨이 팀 */}
                        <div className="flex-1 max-w-[200px] text-center">
                            <div className="inline-flex flex-col items-center">
                                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-blue-500/30 to-blue-500/10 flex items-center justify-center border border-blue-500/30 mb-3 shadow-lg shadow-blue-500/10">
                                    <span className="text-2xl md:text-3xl font-bold text-blue-400">
                                        {awayTeam?.charAt(0) || 'A'}
                                    </span>
                                </div>
                                <p className="text-lg md:text-xl font-bold text-white">
                                    {awayTeam}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">어웨이</p>
                            </div>
                        </div>
                    </div>

                    {/* 경기장 및 일시 정보 */}
                    <div className="mt-8 pt-6 border-t border-dark-border w-full">
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 text-center">
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span className="text-gray-300">{stadium}</span>
                            </div>
                            <div className="hidden md:block w-px h-4 bg-gray-700"></div>
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span className="text-gray-300">{formatDateTime(matchDate)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </SectionCard>

            {/* 추가 정보 섹션 */}
            <SectionCard title="상세 정보">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">제목</label>
                        <p className="text-white">
                            {schedule?.title || getMatchTitle(schedule)}
                        </p>
                    </div>
                </div>
            </SectionCard>
        </div>
    );
};

DetailBasicInfo.propTypes = {
    schedule: PropTypes.object
};

export default DetailBasicInfo;