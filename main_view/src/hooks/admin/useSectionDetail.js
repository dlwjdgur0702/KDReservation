// src/hooks/admin/useSectionDetail.js
import { useState, useEffect } from 'react';
import { useSectionStore } from '../../store/stadium/sectionStore';
import { useSeatStore } from '../../store/stadium/seatStore'; // useSeatStore import

export const useSectionDetail = (sectionId) => {
  const { currentSection, fetchSectionDetail, loading: sectionLoading, reset: resetSection } = useSectionStore();
  const { rows, fetchSeatsForSection, loading: seatLoading, reset: resetSeats } = useSeatStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  
  const loading = sectionLoading || seatLoading; // 로딩 상태 통합

  useEffect(() => {
    // 컴포넌트 마운트 시 초기화
    resetSeats();
    
    if (sectionId) {
      // 먼저 섹션 정보를 불러옵니다.
      fetchSectionDetail(sectionId).then(() => {
        // 섹션 정보 로딩이 완료되면, 해당 섹션의 좌석 정보를 불러옵니다.
        fetchSeatsForSection(sectionId);
      }).catch(error => {
        console.error("섹션 또는 좌석 정보 불러오기 실패:", error);
        // 오류 처리 로직 추가 필요
      });
    }

    return () => {
      resetSection();
      resetSeats();
    };
  }, [sectionId, fetchSectionDetail, fetchSeatsForSection, resetSection, resetSeats]);

  const handleSeatClick = (rowName, index, seat) => {
    // Optional chaining for safety when accessing seat properties
    if (seat?.viewImage) {
      setSelectedSeat({ row: rowName, index, viewImage: seat.viewImage });
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedSeat(null);
  };

  return {
    section: currentSection,
    rows, // seatStore에서 가져온 rows 사용
    loading,
    isModalOpen,
    selectedSeat,
    handleSeatClick,
    closeModal
  };
};
