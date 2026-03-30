// src/pages/admin/stadium/StadiumSectionDetailPage.jsx
import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSectionDetail } from '../../../hooks/admin/useSectionDetail';
import SectionInfoCard from '../../../components/admins/stadium/sectionDetail/SectionInfoCard';
import SeatStatusGrid from '../../../components/admins/stadium/seatConfig/SeatStatusGrid';
import ViewImageModal from '../../../components/admins/stadium/seatConfig/ViewImageModal';
import StadiumAdminHeader from '../../../components/admins/stadium/shared/StadiumAdminHeader';
import EmptySeatState from '../../../components/admins/stadium/seatConfig/EmptySeatState';
import { calculateActiveSeats } from '../../../utils/seatUtil';

const StadiumSectionDetailPage = () => {
  const { sectionId } = useParams();
  const navigate = useNavigate();
  const {
    section,
    rows,
    loading,
    isModalOpen,
    selectedSeat,
    handleSeatClick,
    closeModal
  } = useSectionDetail(sectionId);
  
  console.log("백엔드에서 온 rows 데이터:", rows);

  const totalCalculatedSeats = useMemo(() => {
  if (!rows || Object.keys(rows).length === 0) {
    return 0; // 데이터가 없으면 0개
  }
  return Object.values(rows).reduce((total, currentRow) => {
    const activeInRow = currentRow.filter(seat => seat !== null && seat.id).length;
    return total + activeInRow;
  }, 0);
}, [rows]);

  const hasSeats = useMemo(() => {
    return rows && Object.keys(rows).length > 0;
  }, [rows]);

  if (loading || !section) {
    return <div className="p-8 text-center text-gray-400">데이터를 불러오는 중입니다...</div>;
  }

  return (
    <div className="p-8 min-h-screen text-white">
      <StadiumAdminHeader 
        title={`${section?.name} 구역 상세`}
        subtitle="구역의 상세 정보와 좌석 현황을 관리합니다."
        onBack={() => navigate(-1)}
        actions={[
          { 
            label: "좌석 관리", 
            onClick: () => navigate(`/admin/stadiums/section/${sectionId}/seats/add`),
            variant: 'primary' 
          },
          { 
            label: "구역 수정", 
            onClick: () => navigate(`/admin/stadiums/section/${sectionId}/modify`),
            variant: 'secondary' 
          }
        ]}
      />

      <SectionInfoCard 
        sectionInfo={{ 
          ...section, 
          price: section.price || 0,
          seats: totalCalculatedSeats 
        }} 
      />
    
      {hasSeats ? (
        <SeatStatusGrid rows={rows} onSeatClick={handleSeatClick} />
      ) : (
        <EmptySeatState />
      )}

      <ViewImageModal
        isOpen={isModalOpen}
        onClose={closeModal}
        seatInfo={selectedSeat}
      />
    </div>
  );
};

export default StadiumSectionDetailPage;