// src/hooks/admin/useSectionDetail.js
import { useState, useEffect } from 'react';
import { useSectionStore } from '../../store/stadium/sectionStore';
import { useSeatStore } from '../../store/stadium/seatStore'; // useSeatStore import

export const useSectionDetail = (sectionId) => {
  const { currentSection, fetchSectionWithSeats, loading: sectionLoading, reset: resetSection } = useSectionStore();
  const { rows, loading: seatLoading, reset: resetSeats } = useSeatStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  
  const loading = sectionLoading || seatLoading;

  useEffect(() => {
    if (sectionId) {
      fetchSectionWithSeats(sectionId);
    }

    return () => {
      resetSection();
      resetSeats();
    };
  }, [sectionId, fetchSectionWithSeats, resetSection, resetSeats]);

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
