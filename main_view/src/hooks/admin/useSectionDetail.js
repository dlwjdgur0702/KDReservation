// src/hooks/admin/useSectionDetail.js
import { useState, useEffect } from 'react';
// import { useSectionStore } from '../../store/stadium/sectionStore';
// import { useSeatStore } from '../../store/stadium/seatStore'; // useSeatStore import
import { 
  seatManagerActions,
  seatSectionActions,
  seatSectionSelectors,
  useSeatSectionStore, 
  useSeatManagerSelectors, 
  useSeatManagerStore } from '@/store';

export const useSectionDetail = (sectionId) => {
  // const { 
  //   currentSection, 
  //   fetchSectionWithSeats, 
  //   loading: sectionLoading, 
  //   reset: resetSection 
  // } = useSectionStore();
  
  
  // const { 
  //   rows, // 이제 seatStore.ts에서 서버 데이터를 담고 있는 rows입니다.
  //   loading: seatLoading, 
  //   reset: resetSeats,
  //   fetchSeatsForSection // 서버에서 좌석 정보를 새로 고침 하는 액션
  // } = useSeatStore();

  // section
  const sectionLoading = seatSectionSelectors.useLoading();
  const sectionError = seatSectionSelectors.useError();
  const currentSection = seatSectionSelectors.useSectionById(sectionId);
  const { reset: resetSection } = useSeatSectionStore();
  
  // seat
  const seatLoading = useSeatManagerSelectors.useLoading();
  const seatError = useSeatManagerSelectors.useError();
  const rows = useSeatManagerSelectors.useRows();
  const { reset: resetSeats } = useSeatManagerStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  
  const loading = sectionLoading || seatLoading;
  const error = sectionError || seatError;

  useEffect(() => {
    if (sectionId) {
      // 2. 구역 상세 정보와 좌석 정보를 서버로부터 가져옵니다.
      seatSectionActions.fetchById(sectionId)
      seatManagerActions.fetchSeatsForSection(sectionId) // 추가: 좌석 정보도 명시적으로 호출

    }

    // 언마운트 시 데이터 초기화
    return () => {
      resetSection();
      resetSeats();
    };
  }, [sectionId, resetSection, resetSeats]);

  const handleSeatClick = (rowName, index, seat) => {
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
    rows, // 서버에서 받아온 데이터가 담긴 rows를 그대로 반환합니다.
    loading,
    error,
    isModalOpen,
    selectedSeat,
    handleSeatClick,
    closeModal
  };
};
