import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTeam, deleteTeam } from "../../../apis/team";
import Icons from "../../../components/team/Icons";
import BackButton from "../../../components/team/BackButton";
import SectionCard from "../../../components/team/SectionCard";
import DeleteConfirmModal from "../../../components/team/DeleteConfirmModal";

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

    // 홈 경기장 찾기 (isHome이 true인 첫 번째 stadiumTeam)
    const getHomeStadiumTeam = (stadiumTeams) => {
        if (!stadiumTeams || stadiumTeams.length === 0) return null;
        return stadiumTeams.find(st => st.isHome) || stadiumTeams[0];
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

    const homeStadiumTeam = getHomeStadiumTeam(team.stadiumTeams);
    const hasStadiums = team.stadiumTeams && team.stadiumTeams.length > 0;

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
            {/* 헤더 */}
            <div className="mb-8">
                <BackButton onClick={() => navigate('/admin/teams')} />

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
                            <p className="text-gray-400 text-sm mt-1">
                                {hasStadiums ? `등록 경기장 ${team.stadiumTeams.length}개` : '등록된 경기장 없음'}
                            </p>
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 팀 기본 정보 카드 */}
                <SectionCard icon="team" title="팀 정보">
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

                        {/* 등록일 */}
                        <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-dark-bg/50">
                                <Icons.clock />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">등록일</p>
                                <p className="text-white font-medium">{formatDate(team.createdAt)}</p>
                            </div>
                        </div>
                    </div>
                </SectionCard>

                {/* 홈 경기장 정보 카드 */}
                <SectionCard icon="home" title="홈 경기장">
                    {homeStadiumTeam ? (
                        <div className="p-6 space-y-5">
                            {/* 경기장 이름 */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-dark-bg/50">
                                    <Icons.stadium />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500 mb-1">경기장 이름</p>
                                    <p className="text-white font-medium">{homeStadiumTeam.stadium?.name || '-'}</p>
                                </div>
                            </div>

                            {/* 경기장 주소 */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-dark-bg/50">
                                    <Icons.mapPin />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500 mb-1">경기장 주소</p>
                                    <p className="text-white font-medium text-sm">{homeStadiumTeam.stadium?.address || '-'}</p>
                                </div>
                            </div>

                            {/* 좌석 수 */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-dark-bg/50">
                                    <Icons.users />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500 mb-1">좌석 수</p>
                                    <p className="text-white font-medium">{formatNumber(homeStadiumTeam.stadium?.totalSeats)}석</p>
                                </div>
                            </div>

                            {/* 우선순위 */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-dark-bg/50">
                                    <span className="text-primary font-bold text-sm">#</span>
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500 mb-1">우선순위</p>
                                    <p className="text-white font-medium">{homeStadiumTeam.priority ?? '-'}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-6 text-center text-gray-500">
                            홈 경기장으로 지정된 경기장이 없습니다.
                        </div>
                    )}
                </SectionCard>

                {/* 전체 경기장 목록 카드 */}
                <SectionCard icon="stadium" title="전체 경기장" badge={hasStadiums ? team.stadiumTeams.length : 0}>
                    {hasStadiums ? (
                        <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
                            {team.stadiumTeams.map((stadiumTeam) => (
                                <div
                                    key={stadiumTeam.id}
                                    className="p-4 rounded-xl bg-dark-bg/30 border border-dark-border/30 hover:border-primary/30 transition-all"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2">
                                                <p className="text-white font-medium truncate">
                                                    {stadiumTeam.stadium?.name || '-'}
                                                </p>
                                                {stadiumTeam.isHome && (
                                                    <span className="flex-shrink-0 px-2 py-0.5 text-xs bg-primary/20 text-primary rounded-full">
                                                        홈
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 truncate">
                                                {stadiumTeam.stadium?.address || '-'}
                                            </p>
                                        </div>
                                        <div className="flex-shrink-0 text-right">
                                            <p className="text-xs text-gray-500">우선순위</p>
                                            <p className="text-sm text-white font-medium">{stadiumTeam.priority ?? '-'}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-6 text-center text-gray-500">
                            등록된 경기장이 없습니다.
                        </div>
                    )}
                </SectionCard>
            </div>

            {/* 삭제 확인 모달 */}
            <DeleteConfirmModal
                isOpen={showDeleteModal}
                itemName={team.name}
                onCancel={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                deleting={deleting}
            />
        </div>
    );
};

export default DetailPage;
