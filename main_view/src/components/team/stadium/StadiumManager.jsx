// main_view/src/components/team/stadium/StadiumManager.jsx
import { useState } from "react";

import StadiumTable from "./StadiumTable";
import { DeleteConfirmModal } from "../../common";
import Icons from "../../common/Icons";
import { teamActions } from "../../../store";

const StadiumManager = ({
    stadiumTeams = [],
    onRefresh,
    onOpenAddModal,
    teamId, // teamId 추가
}) => {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // 등록 해제 확인 모달 열기
    const handleOpenDeleteModal = (stadiumTeam) => {
        setDeleteTarget(stadiumTeam);
    };

    // 등록 해제
    const handleRemove = async () => {
        if (!deleteTarget || !teamId) return;

        setDeleting(true);
        try {
            await teamActions.unregisterStadium(teamId, deleteTarget.id);
            setDeleteTarget(null);
            await onRefresh();
        } catch (err) {
            console.error("경기장 해제 실패:", err);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="bg-dark-surface/60 backdrop-blur-md border border-dark-border/40 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
            {/* 헤더 */}
            <div className="relative flex items-center justify-between p-6 border-b border-dark-border/40">
                {/* Subtle gradient background */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent"></div>
                <div className="relative flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 flex items-center justify-center border border-primary/20">
                        <Icons.stadium className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">
                            경기장 관리
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/20 border border-primary/30">
                                <span className="text-xs font-semibold text-primary">
                                    {stadiumTeams.length}개 등록
                                </span>
                            </span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={onOpenAddModal}
                    className="group relative flex items-center gap-2.5 px-5 py-2.5 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300">
                    <Icons.plus className="w-4 h-4" />
                    <span className="text-sm font-semibold">경기장 추가</span>
                </button>
            </div>

            {/* 테이블 */}
            <StadiumTable
                stadiumTeams={stadiumTeams}
                onRemove={handleOpenDeleteModal}
            />

            {/* 삭제 확인 모달 */}
            <DeleteConfirmModal
                isOpen={!!deleteTarget}
                itemName={deleteTarget?.stadium?.name || ""}
                title="경기장 해제"
                itemLabel="경기장"
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleRemove}
                loading={deleting}
            />
        </div>
    );
};

export default StadiumManager;
