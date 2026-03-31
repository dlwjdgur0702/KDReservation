// src/components/users/schedule/menus/MatchDetail.jsx
import React from "react";

const MatchDetail = ({ schedule }) => {
    if (!schedule?.match) {
        return null;
    }

    const { match, matchDate } = schedule;
    const stadium = match.stadium;
    const homeTeam = match.homeTeam;
    const awayTeam = match.awayTeam;

    return (
        <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-[#4a7c59] mb-6">경기 상세 정보</h2>

            {/* 경기 일시 정보 */}
            <div className="mb-6 pb-6 border-b border-stone-200">
                <h3 className="text-lg font-semibold text-stone-700 mb-3">경기 일시</h3>
                <div className="flex items-center gap-2 text-stone-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-lg">{new Date(matchDate).toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        weekday: 'long',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</span>
                </div>
            </div>

            {/* 구장 정보 */}
            <div className="mb-6 pb-6 border-b border-stone-200">
                <h3 className="text-lg font-semibold text-stone-700 mb-3">구장 정보</h3>
                {stadium && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-stone-600">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="text-lg font-medium">{stadium.name}</span>
                        </div>
                        <p className="text-stone-500 ml-7">{stadium.address}</p>
                    </div>
                )}
            </div>

            {/* 홈 팀 정보 */}
            <div className="mb-6 pb-6 border-b border-stone-200">
                <h3 className="text-lg font-semibold text-stone-700 mb-3">홈 팀</h3>
                {homeTeam && (
                    <div className="flex items-center gap-4">
                        {homeTeam.logoUrl && (
                            <img
                                src={homeTeam.logoUrl}
                                alt={homeTeam.name}
                                className="w-16 h-16 object-contain"
                            />
                        )}
                        <div>
                            <p className="text-xl font-bold text-[#4a7c59]">{homeTeam.name}</p>
                            {homeTeam.league && (
                                <p className="text-stone-500 text-sm">{homeTeam.league}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* 어웨이 팀 정보 */}
            <div>
                <h3 className="text-lg font-semibold text-stone-700 mb-3">어웨이 팀</h3>
                {awayTeam && (
                    <div className="flex items-center gap-4">
                        {awayTeam.logoUrl && (
                            <img
                                src={awayTeam.logoUrl}
                                alt={awayTeam.name}
                                className="w-16 h-16 object-contain"
                            />
                        )}
                        <div>
                            <p className="text-xl font-bold text-stone-700">{awayTeam.name}</p>
                            {awayTeam.league && (
                                <p className="text-stone-500 text-sm">{awayTeam.league}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatchDetail;
