import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTeam, deleteTeam } from "../../../apis/team";
import {
    DeleteConfirmModal,
    StadiumManager,
    DetailHeader,
    DetailInfoCard,
} from "../../../components/team";
import AddStadiumModal from "../../../components/team/stadium/AddStadiumModal";
import BackButton from "../../../components/team/BackButton";
import Icons from "../../../components/team/Icons";
import useFormatDate from "../../../hooks/useFormatDate";
import { teamActions, teamSelectors } from "../../../store";

const DetailPage = () => {
    const { teamId } = useParams();
    const { formatDate, formatNumber } = useFormatDate();
    const team = teamSelectors.useTeamById(teamId);

    const navigate = useNavigate();
    const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // 구장 추가 모달 상태
    const [showAddStadiumModal, setShowAddStadiumModal] = useState(false);

    // 팀 삭제 핸들러
    const handleDelete = async () => {
        try {
            setDeleting(true);
            await deleteTeam(teamId);
            navigate("/admin/teams");
        } catch (err) {
            setError(err.message || "팀 삭제에 실패했습니다.");
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    // 홈 경기장 찾기 (isHome이 true인 첫 번째 stadiumTeam)
    const getHomeStadiumTeam = (stadiumTeams) => {
        if (!stadiumTeams || stadiumTeams.length === 0) return null;
        return stadiumTeams.find((st) => st.isHome) || stadiumTeams[0];
    };

    // 경기장 등록 핸들러
    const handleAddStadium = async (stadiumId) => {
        try {
            await teamActions.registerStadium(teamId, stadiumId, false, 1);
            await teamActions.fetchTeamById(teamId);
        } catch (err) {
            console.error("경기장 등록 실패:", err);
            throw err;
        }
    };

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-4xl mx-auto">
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center">
                    <p className="text-red-400">{error}</p>
                    <button
                        onClick={() => navigate("/admin/teams")}
                        className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors">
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
    const existingStadiumIds = (team.stadiumTeams || []).map((st) => st.stadium?.id);

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
            {/* 헤더 */}
            <div className="mb-8">
                <BackButton onClick={() => navigate("/admin/teams")} />

                <DetailHeader
                    title={team.name}
                    initial={team.name}
                    showHomeBadge={!!homeStadiumTeam}
                    badges={[
                        {
                            icon: Icons.stadium,
                            value: hasStadiums
                                ? `경기장 ${team.stadiumTeams.length}개`
                                : "등록된 경기장 없음",
                        },
                    ]}
                    actions={[
                        {
                            label: "수정",
                            icon: Icons.edit,
                            onClick: () =>
                                navigate(`/admin/teams/${teamId}/edit`),
                        },
                        {
                            label: "삭제",
                            icon: Icons.trash,
                            onClick: () => setShowDeleteModal(true),
                            variant: "danger",
                        },
                    ]}
                />
            </div>

            {/* 상단 카드 영역 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                {/* 팀 기본 정보 카드 */}
                <DetailInfoCard
                    icon="team"
                    title="팀 정보"
                    itemHeight="py-3"
                    fields={[
                        {
                            icon: "team",
                            label: "팀 이름",
                            value: team.name || "-",
                            color: "primary",
                        },
                        {
                            icon: "calendar",
                            label: "설립일",
                            value: formatDate(team.foundationDate),
                            color: "blue",
                        },
                        {
                            icon: "clock",
                            label: "등록일",
                            value: formatDate(team.createdAt),
                            color: "amber",
                        },
                    ]}
                />

                {/* 홈 경기장 정보 카드 */}
                <DetailInfoCard
                    icon="home"
                    title="홈 경기장"
                    itemHeight="py-3"
                    fields={
                        homeStadiumTeam
                            ? [
                                  {
                                      icon: "stadium",
                                      label: "경기장 이름",
                                      value:
                                          homeStadiumTeam.stadium?.name || "-",
                                      color: "primary",
                                  },
                                  {
                                      icon: "mapPin",
                                      label: "경기장 주소",
                                      value:
                                          homeStadiumTeam.stadium?.address ||
                                          "-",
                                      color: "purple",
                                  },
                                  {
                                      icon: "users",
                                      label: "수용 인원",
                                      value: `${formatNumber(homeStadiumTeam.stadium?.totalSeats)}석`,
                                      color: "cyan",
                                  },
                                  {
                                      icon: "#",
                                      label: "우선순위",
                                      value: homeStadiumTeam.priority ?? "-",
                                      color: "rose",
                                      badge: homeStadiumTeam.isHome
                                          ? { text: "HOME", variant: "primary" }
                                          : undefined,
                                  },
                              ]
                            : []
                    }
                    emptyState={
                        !homeStadiumTeam && (
                            <div className="p-10 text-center">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-dark-bg/50 flex items-center justify-center">
                                    <Icons.stadium className="w-8 h-8 text-gray-600" />
                                </div>
                                <p className="text-gray-500 text-sm">
                                    홈 경기장으로 지정된 경기장이 없습니다.
                                </p>
                            </div>
                        )
                    }
                />
            </div>

            {/* 하단 구장 관리 */}
            <StadiumManager
                stadiumTeams={team.stadiumTeams || []}
                onRefresh={() => teamActions.fetchTeamById(teamId)}
                onOpenAddModal={() => setShowAddStadiumModal(true)}
            />

            {/* 경기장 추가 모달 - DetailPage에서 직접 렌더링 */}
            <AddStadiumModal
                isOpen={showAddStadiumModal}
                onClose={() => setShowAddStadiumModal(false)}
                onAdd={handleAddStadium}
                existingStadiumIds={existingStadiumIds}
            />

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
