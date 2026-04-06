import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteTeam } from "../../../apis/team";
import { getSectionsByStadium } from "../../../apis/section";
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
    const [sections, setSections] = useState([]);

    const [showAddStadiumModal, setShowAddStadiumModal] = useState(false);
    const [showLogoModal, setShowLogoModal] = useState(false);
    const [logoFile, setLogoFile] = useState(null);
    const [updatingLogo, setUpdatingLogo] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    useEffect(() => {
        teamActions.fetchTeamById(teamId);
    }, [teamId]);

    const homeStadiumTeam = useMemo(() => {
        if (!team?.stadiumTeams || team.stadiumTeams.length === 0) return null;
        return team.stadiumTeams.find((st) => st.priority === 1) || team.stadiumTeams[0];
    }, [team?.stadiumTeams]);

    useEffect(() => {
        if (homeStadiumTeam?.stadium?.id) {
            getSectionsByStadium(homeStadiumTeam.stadium.id).then(setSections);
        }
    }, [homeStadiumTeam?.stadium?.id]);

    const totalCalculatedSeats = useMemo(() => {
        return sections.reduce((total, section) => {
            let seatCount = 0;
            try {
                const storedData = localStorage.getItem(`seats_${section.id}`);
                if (storedData) {
                    const rows = JSON.parse(storedData);
                    Object.values(rows).forEach(row => {
                        if (Array.isArray(row)) {
                            seatCount += row.filter(seat => seat.active).length;
                        }
                    });
                } else {
                    seatCount = section.seats || 0;
                }
            } catch (e) {
                seatCount = section.seats || 0;
            }
            return total + seatCount;
        }, 0);
    }, [sections]);

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await deleteTeam(teamId);
            navigate("/admin/teams");
        } catch (err) {
            setDeleteError(err.message || "팀 삭제에 실패했습니다.");
            setDeleting(false);
            setShowDeleteModal(false);
        }
    };

    const handleAddStadium = async (stadiumId, priority) => {
        try {
            await teamActions.registerStadium(teamId, stadiumId, priority);
            await teamActions.fetchTeamById(teamId);
        } catch (err) {
            console.error("경기장 등록 실패:", err);
            throw err;
        }
    };

    const handleLogoClick = () => { 
        setShowLogoModal(true); 
    };
    const handleLogoChange = (file) => { setLogoFile(file); };
    
    const handleLogoRemove = async () => {
        try {
            setUpdatingLogo(true);
            await teamActions.deleteLogo(teamId);
            await teamActions.fetchTeamById(teamId);
            setLogoFile(null);
            setShowLogoModal(false);
        } catch (err) { console.error("로고 삭제 실패:", err); }
        finally { setUpdatingLogo(false); }
    };

    const handleLogoSave = async () => {
        if (!logoFile) return;
        try {
            setUpdatingLogo(true);
            if (team?.logo) { await teamActions.updateLogo(teamId, logoFile); }
            else { await teamActions.addLogo(teamId, logoFile); }
            await teamActions.fetchTeamById(teamId);
            setLogoFile(null);
            setShowLogoModal(false);
        } catch (err) { console.error("로고 저장 실패:", err); }
        finally { setUpdatingLogo(false); }
    };

    const getLogoPreview = () => {
        if (logoFile) return URL.createObjectURL(logoFile);
        if (team?.logo?.storedName) return `http://localhost:8080/api/images/${team.logo.storedName}`;
        return null;
    };

    if (error) return <div className="p-8 text-center text-red-400">{error}</div>;
    if (!team) return null;

    const hasStadiums = team.stadiumTeams && team.stadiumTeams.length > 0;
    const existingStadiumIds = (team.stadiumTeams || []).map((st) => st.stadium?.id);
    const logoUrl = team?.logo?.storedName ? `http://localhost:8080/api/images/${team.logo.storedName}` : null;

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
            <div className="mb-8">
                <BackButton onClick={() => navigate("/admin/teams")} />
                <DetailHeader
                    title={team.name}
                    initial={team.name}
                    logoUrl={logoUrl}
                    onLogoClick={handleLogoClick}
                    showHomeBadge={!!homeStadiumTeam}
                    badges={[{ icon: Icons.stadium, value: hasStadiums ? `경기장 ${team.stadiumTeams.length}개` : "등록된 경기장 없음" }]}
                    actions={[
                        { label: "수정", icon: Icons.edit, onClick: () => navigate(`/admin/teams/${teamId}/edit`) },
                        { label: "삭제", icon: Icons.trash, onClick: () => setShowDeleteModal(true), variant: "danger" },
                    ]}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                <DetailInfoCard
                    icon="team"
                    title="팀 정보"
                    itemHeight="py-3"
                    fields={[
                        { icon: "team", label: "팀 이름", value: team.name || "-", color: "primary" },
                        { icon: "calendar", label: "설립일", value: formatDate(team.foundationDate), color: "blue" },
                        { icon: "clock", label: "등록일", value: formatDate(team.createdAt), color: "amber" },
                    ]}
                />

                <DetailInfoCard
                    icon="home"
                    title="홈 경기장"
                    itemHeight="py-3"
                    fields={
                        homeStadiumTeam ? [
                            { icon: "stadium", label: "경기장 이름", value: homeStadiumTeam.stadium?.name || "-", color: "primary" },
                            { icon: "mapPin", label: "경기장 주소", value: homeStadiumTeam.stadium?.address || "-", color: "purple" },
                            { icon: "users", label: "수용 인원", value: `${formatNumber(totalCalculatedSeats)}석`, color: "cyan" },
                            { icon: "#", label: "우선순위", value: homeStadiumTeam.priority ?? "-", color: "rose" },
                        ] : []
                    }
                    emptyState={!homeStadiumTeam && (
                        <div className="p-10 text-center"><p className="text-gray-500 text-sm">홈 경기장으로 지정된 경기장이 없습니다.</p></div>
                    )}
                />
            </div>

            <StadiumManager stadiumTeams={team.stadiumTeams || []} onRefresh={() => teamActions.fetchTeamById(teamId)} onOpenAddModal={() => setShowAddStadiumModal(true)} teamId={teamId} />
            <AddStadiumModal isOpen={showAddStadiumModal} onClose={() => setShowAddStadiumModal(false)} onAdd={handleAddStadium} existingStadiumIds={existingStadiumIds} />

            {/* 로고 업로드 모달 */}
            <Modal isOpen={showLogoModal} onClose={() => !updatingLogo && setShowLogoModal(false)}>
                <div className="p-6">
                    <h2 className="text-xl font-bold text-white mb-4">팀 로고 변경</h2>

                    <ImageUpload
                        currentImage={getLogoPreview()}
                        onImageChange={handleLogoChange}
                        onImageRemove={handleLogoRemove}
                        label="팀 로고"
                        accept="image/*"
                        maxSize={5 * 1024 * 1024}
                    />

                    <div className="flex gap-3 mt-6 justify-end">
                        <button
                            onClick={() => setShowLogoModal(false)}
                            disabled={updatingLogo}
                            className="px-4 py-2 text-sm font-medium text-gray-300 bg-slate-700 rounded-lg hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            취소
                        </button>
                        <button
                            onClick={handleLogoSave}
                            disabled={!logoFile || updatingLogo}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {updatingLogo ? "저장 중..." : "저장"}
                        </button>
                    </div>
                </div>
            </Modal>

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="팀 삭제"
                message={`정말로 "${team.name}" 팀을 삭제하시겠습니까?`}
                isLoading={deleting}
            />
        </div>
    );
};
export default DetailPage;
