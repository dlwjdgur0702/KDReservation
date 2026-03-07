import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTeam, deleteTeam } from "../../../apis/team";

// SVG 아이콘 컴포넌트
const Icons = {
    arrowLeft: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
    ),
    team: () => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
    ),
    stadium: () => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h19.5M2.25 19.5h19.5M2.25 9l9-6.75 9 6.75m-18 6L12 12.75l9 2.25" />
        </svg>
    ),
    edit: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
        </svg>
    ),
    trash: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
        </svg>
    ),
    calendar: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
    ),
    mapPin: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
    ),
    users: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
    ),
    home: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
        </svg>
    ),
    check: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
    ),
    x: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
    warning: () => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
    ),
};

const DetailPage = () => {
    const { teamId } = useParams();
    const navigate = useNavigate();
    const [team, setTeam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // 팀 상세 조회
    const fetchTeam = async () => {
        try {
            setLoading(true);
            const data = await getTeam(teamId);
            console.log(data)
            setTeam(data);
        } catch (err) {
            setError(err.message || "팀 정보를 불러오는데 실패했습니다.");
            console.error('팀 상세 조회 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeam();
    }, [teamId]);

    // 팀 삭제 핸들러
    const handleDelete = async () => {
        try {
            setDeleting(true);
            await deleteTeam(teamId);
            navigate('/admin/teams');
        } catch (err) {
            setError(err.message || "팀 삭제에 실패했습니다.");
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    // 날짜 포맷팅
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // 숫자 포맷팅
    const formatNumber = (num) => {
        if (!num) return '0';
        return num.toLocaleString('ko-KR');
    };

    // 홈 경기장 찾기 (isHome이 true인 첫 번째 stadiumTeam의 stadium)
    const getHomeStadium = (stadiumTeams) => {
        if (!stadiumTeams || stadiumTeams.length === 0) return null;
        const homeTeam = stadiumTeams.find(st => st.isHome);
        return homeTeam ? homeTeam.stadium : stadiumTeams[0].stadium;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-dark-border border-t-primary rounded-full animate-spin mx-auto" />
                    <p className="mt-4 text-gray-400">팀 정보를 불러오는 중...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-4xl mx-auto">
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center">
                    <p className="text-red-400">{error}</p>
                    <button
                        onClick={() => navigate('/admin/teams')}
                        className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors"
                    >
                        목록으로 돌아가기
                    </button>
                </div>
            </div>
        );
    }

    if (!team) {
        return null;
    }

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
            {/* 헤더 */}
            <div className="mb-8">
                {/* 뒤로가기 버튼 */}
                <button
                    onClick={() => navigate('/admin/teams')}
                    className="flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-4 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">←</span>
                    <span className="text-sm">목록으로</span>
                </button>

                {/* 타이틀 & 액션 버튼 */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                            <span className="text-2xl font-bold text-primary">
                                {team.name?.charAt(0)?.toUpperCase() || '?'}
                            </span>
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white">{team.name}</h1>
                            <p className="text-gray-400 text-sm mt-1">팀 상세 정보</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => navigate(`/admin/teams/${teamId}/edit`)}
                            className="flex items-center gap-2 px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-primary hover:text-primary transition-all"
                        >
                            <Icons.edit />
                            <span className="text-sm">수정</span>
                        </button>
                        <button
                            onClick={() => setShowDeleteModal(true)}
                            className="flex items-center gap-2 px-4 py-2 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 transition-all"
                        >
                            <Icons.trash />
                            <span className="text-sm">삭제</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 팀 정보 카드 */}
                <div className="bg-dark-surface/50 backdrop-blur-sm border border-dark-border/50 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-dark-border/50 bg-gradient-to-r from-primary/10 to-transparent">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/20 text-primary">
                                <Icons.team />
                            </div>
                            <h2 className="text-lg font-semibold text-white">팀 정보</h2>
                        </div>
                    </div>

                    <div className="p-6 space-y-5">
                        {/* 팀 이름 */}
                        <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-dark-bg/50">
                                <Icons.team />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">팀 이름</p>
                                <p className="text-white font-medium">{team.name || '-'}</p>
                            </div>
                        </div>

                        {/* 설립일 */}
                        <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-dark-bg/50">
                                <Icons.calendar />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">설립일</p>
                                <p className="text-white font-medium">{formatDate(team.foundationDate)}</p>
                            </div>
                        </div>

                        {/* 우선순위 & 홈 팀 여부 */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-dark-bg/50">
                                    <span className="text-primary font-bold text-sm">#</span>
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500 mb-1">우선순위</p>
                                    <p className="text-white font-medium">{team.stadiumTeam?.priority ?? '-'}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-dark-bg/50">
                                    <Icons.home />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500 mb-1">홈 팀</p>
                                    <div className="flex items-center gap-2">
                                        {team.stadiumTeam?.isHome ? (
                                            <>
                                                <span className="w-2 h-2 rounded-full bg-primary" />
                                                <span className="text-white font-medium">예</span>
                                            </>
                                        ) : (
                                            <>
                                                <span className="w-2 h-2 rounded-full bg-gray-500" />
                                                <span className="text-gray-400 font-medium">아니오</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 경기장 정보 카드 */}
                <div className="bg-dark-surface/50 backdrop-blur-sm border border-dark-border/50 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-dark-border/50 bg-gradient-to-r from-primary/10 to-transparent">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/20 text-primary">
                                <Icons.stadium />
                            </div>
                            <h2 className="text-lg font-semibold text-white">경기장 정보</h2>
                        </div>
                    </div>

                    {(() => {
                        const stadium = getHomeStadium(team.stadiumTeams);
                        return stadium ? (
                            <div className="p-6 space-y-5">
                                {/* 경기장 이름 */}
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-dark-bg/50">
                                        <Icons.stadium />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 mb-1">경기장 이름</p>
                                        <p className="text-white font-medium">{stadium.name || '-'}</p>
                                    </div>
                                </div>

                                {/* 경기장 주소 */}
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-dark-bg/50">
                                        <Icons.mapPin />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 mb-1">경기장 주소</p>
                                        <p className="text-white font-medium">{stadium.address || '-'}</p>
                                    </div>
                                </div>

                                {/* 좌석 수 */}
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-dark-bg/50">
                                        <Icons.users />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 mb-1">좌석 수</p>
                                        <p className="text-white font-medium">{formatNumber(stadium.totalSeats)}석</p>
                                    </div>
                                </div>

                                {/* 등록일 */}
                                <div className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-dark-bg/50">
                                        <Icons.calendar />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 mb-1">등록일</p>
                                        <p className="text-white font-medium">{formatDate(stadium.createdAt)}</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-6 text-center text-gray-500">
                                등록된 경기장 정보가 없습니다.
                            </div>
                        );
                    })()}
                </div>
            </div>

            {/* 삭제 확인 모달 */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-surface border border-dark-border rounded-2xl max-w-md w-full p-6 animate-modal-in">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                                <Icons.warning />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">팀 삭제</h3>
                                <p className="text-sm text-gray-400">이 작업은 되돌릴 수 없습니다</p>
                            </div>
                        </div>

                        <p className="text-gray-300 mb-6">
                            정말로 <span className="text-primary font-semibold">{team.name}</span> 팀을 삭제하시겠습니까?
                            이 작업은 되돌릴 수 없습니다.
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                disabled={deleting}
                                className="flex items-center gap-2 px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:text-white transition-all disabled:opacity-50"
                            >
                                <Icons.x />
                                <span>취소</span>
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
                            >
                                {deleting ? (
                                    <>
                                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        <span>삭제 중...</span>
                                    </>
                                ) : (
                                    <>
                                        <Icons.trash />
                                        <span>삭제</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DetailPage;
