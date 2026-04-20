// src/pages/admin/stadium/StadiumSectionDetailPage.jsx
import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSectionDetail } from "../../../hooks/admin/useSectionDetail";
import SectionInfoCard from "../../../components/admins/stadium/sectionDetail/SectionInfoCard";
import SeatStatusGrid from "../../../components/admins/stadium/seatConfig/SeatStatusGrid";
import ViewImageModal from "../../../components/admins/stadium/seatConfig/ViewImageModal";
import StadiumAdminHeader from "../../../components/admins/stadium/shared/StadiumAdminHeader";
import EmptySeatState from "../../../components/admins/stadium/seatConfig/EmptySeatState";
import { loginSelectors, useLoginStore } from "@/store";

const StadiumSectionDetailPage = () => {
    const { sectionId } = useParams();
    const navigate = useNavigate();
    const { isAdmin } = useLoginStore()
    const {
        section,
        rows,
        loading,
        error,
        isModalOpen,
        handleSeatClick,
        handleDeleteViewpoint,
        closeModal,
        viewpoints,
        selectedSeat,
        setSelectedSeat
    } = useSectionDetail(sectionId);

    // const totalCalculatedSeats = useMemo(() => {
    //     if (!rows || Object.keys(rows).length === 0) {
    //         return 0; // 데이터가 없으면 0개
    //     }
    //     return Object.values(rows).reduce((total, currentRow) => {
    //         const activeInRow = currentRow.filter(
    //             (seat) => seat !== null && seat.id,
    //         ).length;
    //         return total + activeInRow;
    //     }, 0);
    // }, [rows]);
    
    const hasSeats = useMemo(() => {
        return rows && Object.keys(rows).length > 0;
    }, [rows]);

    if (loading || !section) {
        return (
            <div className="p-8 text-center text-gray-400">
                데이터를 불러오는 중입니다...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-center text-red-400">
                <p className="mb-2">데이터를 불러오는데 실패했습니다.</p>
                <p className="text-sm text-gray-500">{error}</p>
            </div>
        );
    }
    console.log(isAdmin)

    return (
        <div className="p-8 min-h-screen text-white">
            <StadiumAdminHeader
                title={`${section?.name} 구역 상세`}
                subtitle="구역의 상세 정보와 좌석 현황을 관리합니다."
                onBack={() => navigate("/admin/stadiums")}
                actions={[
                    {
                        label: "좌석 관리",
                        onClick: () =>
                            navigate(
                                `/admin/stadiums/section/${sectionId}/seats/add`,
                            ),
                        variant: "primary",
                    },
                    {
                        label: "구역 수정",
                        onClick: () =>
                            navigate(
                                `/admin/stadiums/section/${sectionId}/modify`,
                            ),
                        variant: "secondary",
                    },
                ]}
            />

            <SectionInfoCard
                sectionInfo={{
                    ...section,
                    price: section.price || 0,
                    seats: section.stadium.totalSeats,
                }}
            />

            {rows == null || Object.keys(rows).length === 0 ? (
                <EmptySeatState />
            ) : (
                <SeatStatusGrid rows={rows} onSeatClick={handleSeatClick} />
            )}

            <ViewImageModal
                seat={selectedSeat}
                canEdit={isAdmin}
                onDelete={handleDeleteViewpoint}
                isOpen={isModalOpen}
                onClose={closeModal}
                viewpoints={viewpoints}
            />
        </div>
    );
};

export default StadiumSectionDetailPage;
