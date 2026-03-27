// src/pages/admin/stadium/StadiumSectionDetailPage.jsx
import React, {useMemo} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSectionDetail } from '../../../hooks/admin/useSectionDetail';
import SectionInfoCard from '../../../components/admins/stadium/SectionInfoCard';
import SeatStatusGrid from '../../../components/admins/stadium/SeatStatusGrid';
import ViewImageModal from '../../../components/admins/stadium/ViewImageModal';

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

  const totalCalculatedSeats = useMemo(() => {
    if (!rows || Object.keys(rows).length === 0) {
      return section?.seats || 0; // 데이터가 없으면 구역 정보의 기본 좌석수 반환
    }

    let activeCount = 0;
    Object.values(rows).forEach(row => {
      if (Array.isArray(row)) {
        activeCount += row.filter(seat => seat.active).length;
      }
    });
    return activeCount;
  }, [rows, section]);

  const hasSeats = useMemo(() => {
    if (!rows) return false;
    return Object.keys(rows).length > 0;
  }, [rows]);

  if (loading || !section) {
    return <div className="p-8 text-center text-gray-400">데이터를 불러오는 중입니다...</div>;
  }

  return (
    <div className="p-8 min-h-screen text-white bg-[#0a0b10]">
      <div className="flex justify-between items-center mb-10">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-white transition-colors flex items-center gap-2.5 group"
        >
          <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
          <span className="text-sm font-medium">돌아가기</span>
        </button>
        <div className="flex gap-4">
          <button
            onClick={() => navigate(`/admin/stadiums/section/${sectionId}/seats/add`)}
            className="px-7 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-black shadow-lg shadow-primary/10 transition-all active:scale-95"
          >
            좌석 관리
          </button>
          <button
            onClick={() => navigate(`/admin/stadiums/section/${sectionId}/modify`)}
            className="px-7 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-black border border-white/5 transition-all active:scale-95"
          >
            구역 수정
          </button>
        </div>
      </div>

      <SectionInfoCard 
      sectionInfo={{ 
        ...section, 
        // section.price가 없을 경우를 대비해 0 또는 기본값 설정
        price: section.price || 0,
        seats: totalCalculatedSeats 
      }} 
    />
    
      {hasSeats ? (
        <SeatStatusGrid rows={rows} onSeatClick={handleSeatClick} />
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
          <p className="text-gray-500">등록된 좌석 정보가 없습니다.</p>
        </div>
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
