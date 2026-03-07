import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTeams } from "../../../apis/team";
import useCustomMove from "../../../hooks/useCustomMove";

/*
{
    id: long
    name: string
    foundationDate: date
    stadiumTeam: {
        id: long
        team: { current Team }
        stadium: {
            id: long
            name: string
            address: string
            totalSeats: int
            createAt: date
            updateAt: date
        }
        idHome: bool
        priority: int
    }
}
*/

const initState = [];

const HomePage = () => {
    const navigate = useNavigate();
    const { page, size, refresh } = useCustomMove();
    const [teams, setTeams] = useState(initState);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [animating, setAnimating] = useState(false);

    // 팀 목록 조회
    const fetchTeams = async () => {
        try {
            setLoading(true);
            setAnimating(true);
            const data = await getTeams({ page, size });
            setTeams(data);
        } catch (err) {
            setError(err.message);
            console.error('팀 목록 조회 실패:', err);
        } finally {
            setLoading(false);
            setTimeout(() => setAnimating(false), 100);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, [page, size, refresh]);

    // 팀 추가 버튼 클릭 핸들러
    const handleAddTeam = () => {
        navigate('/admin/teams/add');
    };

    // 팀 카드 클릭 핸들러
    const handleTeamClick = (teamId) => {
        navigate(`/admin/teams/${teamId}`);
    };

    // 팀 이름의 첫 글자 추출 (아바타용)
    const getInitial = (name) => {
        return name?.charAt(0).toUpperCase() || '?';
    };

    // 설명 텍스트 길이 제한
    const truncateDescription = (desc, maxLength = 60) => {
        if (!desc) return '등록된 설명이 없습니다';
        return desc.length > maxLength ? desc.substring(0, maxLength) + '...' : desc;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* 배경 데코레이션 - 스트라이프 패턴 */}
            <div className="fixed inset-0 opacity-5 pointer-events-none overflow-hidden">
                <div className="absolute inset-0" style={{
                    backgroundImage: `repeating-linear-gradient(
                        45deg,
                        transparent,
                        transparent 10px,
                        rgba(132, 177, 121, 0.1) 10px,
                        rgba(132, 177, 121, 0.1) 20px
                    )`
                }} />
            </div>

            <div className="relative z-10 p-6 md:p-10 max-w-7xl mx-auto">
                {/* 헤더 섹션 */}
                <header className="mb-10">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <div>
                            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
                                팀 <span className="text-primary">관리</span>
                            </h1>
                            <p className="text-slate-400 text-sm">
                                스포츠 팀 정보를 관리하고 구장을 연결하세요
                            </p>
                        </div>
                        <button
                            onClick={handleAddTeam}
                            className="group relative px-6 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-lg transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 active:translate-y-0"
                        >
                            <span className="flex items-center gap-2">
                                <svg className="w-5 h-5 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                                </svg>
                                팀 추가
                            </span>
                            <div className="absolute inset-0 rounded-lg bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                    </div>

                    {/* 구분선 */}
                    <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
                </header>

                {/* 로딩 상태 */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-slate-700 border-t-primary rounded-full animate-spin" />
                            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-primary/50 rounded-full animate-spin animation-delay-150" />
                        </div>
                        <p className="mt-6 text-slate-400 text-sm animate-pulse">팀 정보를 불러오는 중...</p>
                    </div>
                )}

                {/* 에러 상태 */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center backdrop-blur-sm">
                        <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-red-400 font-medium">{error}</p>
                        <button
                            onClick={fetchTeams}
                            className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors text-sm"
                        >
                            다시 시도
                        </button>
                    </div>
                )}

                {/* 팀 리스트 그리드 */}
                {!loading && !error && teams.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {teams.map((team, index) => (
                            <div
                                key={team.id}
                                onClick={() => handleTeamClick(team.id)}
                                className={`group relative bg-slate-800/50 hover:bg-slate-800/70 border border-slate-700/50 hover:border-primary/50 rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 ${animating ? 'opacity-0 animate-fadeInUp' : 'opacity-100'}`}
                                style={{ animationDelay: `${index * 80}ms` }}
                            >
                                {/* 호버 시 빛나는 효과 */}
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-transparent group-hover:to-transparent transition-all duration-500 pointer-events-none" />

                                {/* 팀 아바타 */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300">
                                        <span className="text-white font-black text-xl">
                                            {getInitial(team.name)}
                                        </span>
                                    </div>
                                    <svg className="w-5 h-5 text-slate-500 group-hover:text-primary group-hover:translate-x-1 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>

                                {/* 팀 이름 */}
                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-light transition-colors line-clamp-1">
                                    {team.name}
                                </h3>

                                {/* 설명 */}
                                <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-2">
                                    {truncateDescription(team.description)}
                                </p>

                                {/* 구장 정보 (있는 경우) */}
                                {team.stadiumTeam?.stadium && (
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span className="truncate">{team.stadiumTeam.stadium.name}</span>
                                    </div>
                                )}

                                {/* 하단 장식선 */}
                                <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent group-hover:via-primary/50 transition-colors duration-300" />
                            </div>
                        ))}
                    </div>
                )}

                {/* 빈 상태 */}
                {!loading && !error && teams.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6">
                            <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">등록된 팀이 없습니다</h3>
                        <p className="text-slate-500 text-sm mb-6">첫 번째 팀을 등록하여 시작하세요</p>
                        <button
                            onClick={handleAddTeam}
                            className="px-6 py-3 bg-primary hover:bg-primary-hover text-white font-semibold rounded-lg transition-colors shadow-lg shadow-primary/30"
                        >
                            팀 추가하기
                        </button>
                    </div>
                )}

                {/* 팀 카운트 배지 */}
                {!loading && !error && teams.length > 0 && (
                    <div className="fixed bottom-6 right-6 bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-full px-4 py-2 shadow-xl">
                        <span className="text-sm text-slate-400">
                            총 <span className="text-primary font-bold">{teams.length}</span>개 팀
                        </span>
                    </div>
                )}
            </div>

            <style jsx>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .animate-fadeInUp {
                    animation: fadeInUp 0.5s ease-out forwards;
                }

                .animation-delay-150 {
                    animation-delay: 150ms;
                }

                .line-clamp-1 {
                    display: -webkit-box;
                    -webkit-line-clamp: 1;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .line-clamp-2 {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
            `}</style>
        </div>
    );
};

export default HomePage;
