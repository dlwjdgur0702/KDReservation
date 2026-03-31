// src/hooks/admin/useSectionDetail.js
import { useState, useEffect } from 'react';
import {
  seatManagerActions,
  seatSectionActions,
  seatSectionSelectors,
  useSeatSectionStore,
  useSeatManagerSelectors,
  useSeatManagerStore } from '@/store';

export const useSectionDetail = (sectionId) => {
  // section
  const sectionLoading = seatSectionSelectors.useLoading();
  const sectionError = seatSectionSelectors.useError();
  const currentSection = seatSectionSelectors.useSection();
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
      const numericSectionId = Number(sectionId);
      seatSectionActions.fetchById(numericSectionId);
      seatManagerActions.fetchSeatsForSection(numericSectionId);
    }

    return () => {
      resetSeats();
      resetSection();
    };
  }, [sectionId]);

  const handleSeatClick = (rowName, index, seat) => {
    console.log("클릭한 좌석 데이터:", seat);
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
    rows,
    loading,
    error,
    isModalOpen,
    selectedSeat,
    handleSeatClick,
    closeModal
  };
};
