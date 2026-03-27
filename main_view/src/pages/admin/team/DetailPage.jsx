import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteTeam } from "../../../apis/team";
import {
    StadiumManager,
    DetailHeader,
    DetailInfoCard,
    AddStadiumModal,
} from "@/components";
import { DeleteConfirmModal } from "../../../components/common";
import BackButton from "../../../components/common/button/BackButton";
import Icons from "../../../components/common/Icons";
import { formatDate, formatNumber } from "../../../utils/dateUtil";
import { teamActions, teamSelectors } from "../../../store";
import { Modal } from "../../../components/common";
import { ImageUpload } from "../../../components/common";

const DetailPage = () => {
    const { teamId } = useParams();
    const team = teamSelectors.useTeamById(teamId);
    const error = teamSelectors.useError();
    const loading = teamSelectors.useLoading();
    const navigate = useNavigate();
    // const [error, setError] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    // const [deleting, setDeleting] = useState(false);

    // 구장 추가 모달 상태
    const [showAddStadiumModal, setShowAddStadiumModal] = useState(false);

    // 로고 수정 모달 상태
    const [showLogoModal, setShowLogoModal] = useState(false);
    const [logoFile, setLogoFile] = useState(null);
    const [updatingLogo, setUpdatingLogo] = useState(false);

    useEffect(() => {
       teamActions.fetchTeamById(teamId)
    }, [teamId])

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
    const handleAddStadium = async (stadiumId, isHome, priority) => {
        try {
            await teamActions.registerStadium(teamId, stadiumId, isHome, priority);
            await teamActions.fetchTeamById(teamId);
        } catch (err) {
            console.error("경기장 등록 실패:", err);
            throw err;
        }
    };

    // 로고 관련 핸들러
    const handleLogoClick = () => {
        setShowLogoModal(true);
    };

    const handleLogoChange = (file) => {
        setLogoFile(file);
    };

    const handleLogoRemove = async () => {
        try {
            setUpdatingLogo(true);
            await teamActions.deleteLogo(teamId);
            await teamActions.fetchTeamById(teamId);
            setLogoFile(null);
            setShowLogoModal(false);
        } catch (err) {
            console.error("로고 삭제 실패:", err);
        } finally {
            setUpdatingLogo(false);
        }
    };

    const handleLogoSave = async () => {
        if (!logoFile) return;

        try {
            setUpdatingLogo(true);
            if (team?.logo) {
                await teamActions.updateLogo(teamId, logoFile);
            } else {
                await teamActions.addLogo(teamId, logoFile);
            }
            await teamActions.fetchTeamById(teamId);
            setLogoFile(null);
            setShowLogoModal(false);
        } catch (err) {
            console.error("로고 저장 실패:", err);
        } finally {
            setUpdatingLogo(false);
        }
    };

    // 로고 미리보기 URL
    const getLogoPreview = () => {
        if (logoFile) {
            return URL.createObjectURL(logoFile);
        }
        if (team?.logo?.storedName) {
            return `http://localhost:8080/api/images/${team.logo.storedName}`;
        }
        return null;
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

    // 로고 URL 생성
    const logoUrl = team?.logo?.storedName
        ? `http://localhost:8080/api/images/${team.logo.storedName}`
        : null;

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
            {/* 헤더 */}
            <div className="mb-8">
                <BackButton onClick={() => navigate("/admin/teams")} />

                <DetailHeader
                    title={team.name}
                    initial={team.name}
                    logoUrl={logoUrl}
                    onLogoClick={handleLogoClick}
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
                teamId={teamId}
            />

            {/* 경기장 추가 모달 - DetailPage에서 직접 렌더링 */}
            <AddStadiumModal
                isOpen={showAddStadiumModal}
                onClose={() => setShowAddStadiumModal(false)}
                onAdd={handleAddStadium}
                existingStadiumIds={existingStadiumIds}
            />

            {/* 로고 수정 모달 */}
            <Modal
                isOpen={showLogoModal}
                onClose={() => {
                    setShowLogoModal(false);
                    setLogoFile(null);
                }}
                title="팀 로고 수정"
                description="로고를 변경하거나 삭제하세요"
                size="sm">
                <div className="space-y-4">
                    <ImageUpload
                        label="새 로고"
                        currentImage={getLogoPreview()}
                        onImageChange={handleLogoChange}
                        onImageRemove={handleLogoRemove}
                        accept="image/png, image/jpeg, image/jpg, image/gif, image/webp"
                        maxSize={5 * 1024 * 1024}
                        disabled={updatingLogo}
                    />

                    <div className="flex justify-end gap-2 pt-4">
                        <button
                            onClick={() => {
                                setShowLogoModal(false);
                                setLogoFile(null);
                            }}
                            disabled={updatingLogo}
                            className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white rounded-lg">
                            취소
                        </button>
                        <button
                            onClick={handleLogoSave}
                            disabled={!logoFile || updatingLogo}
                            className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-lg disabled:opacity-50">
                            {updatingLogo ? "저장 중..." : "저장"}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* 삭제 확인 모달 */}
            <DeleteConfirmModal
                isOpen={showDeleteModal}
                itemName={team.name}
                title="팀 삭제"
                itemLabel="팀"
                onCancel={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                loading={loading}
            />
        </div>
    );
};

export default DetailPage;
