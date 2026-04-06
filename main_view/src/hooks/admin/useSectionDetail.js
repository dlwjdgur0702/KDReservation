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
  const rows = useSeatManagerSelectors.useNewRows();
  const viewpoints = useSeatManagerSelectors.useCurrentViewpoints();
  const { reset: resetSeats } = useSeatManagerStore();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const loading = sectionLoading || seatLoading;
  const error = sectionError || seatError;

  useEffect(() => {
    if (sectionId) {
      const numericSectionId = Number(sectionId);
      seatSectionActions.fetchById(numericSectionId);
      seatManagerActions.getSeatAsGrid(numericSectionId);
    }

    return () => {
      resetSeats();
      resetSection();
    };
  }, [sectionId]);

  const handleSeatClick = (rowName, index, seat) => {
    // console.log(`Clicked seat at row ${rowName}, index ${index}:`, seat);
    if (!seat || !seat.id) {
      console.error("Invalid seat data");
      return;
    }
    setIsModalOpen(true);
    seatManagerActions.getSeatViewpoints(seat.id);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return {
    section: currentSection,
    rows,
    loading,
    error,
    isModalOpen,
    handleSeatClick,
    closeModal,
    viewpoints
  };
};
