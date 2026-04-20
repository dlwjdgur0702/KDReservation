// src/hooks/admin/useSectionDetail.js
import { useState, useEffect } from 'react';
import {
  seatManagerActions,
  seatSectionActions,
  seatSectionSelectors,
  useSeatSectionStore,
  seatManagerSelectors,
  useSeatManagerStore } from '@/store';

export const useSectionDetail = (sectionId) => {
  // section
  const sectionLoading = seatSectionSelectors.useLoading();
  const sectionError = seatSectionSelectors.useError();
  const currentSection = seatSectionSelectors.useSection();
  const { reset: resetSection } = useSeatSectionStore();

  // seat
  const seatLoading = seatManagerSelectors.useLoading();
  const seatError = seatManagerSelectors.useError();
  const rows = seatManagerSelectors.useNewRows();
  const viewpoints = seatManagerSelectors.useCurrentViewpoints();
  const [ selectedSeat, setSelectedSeat ] = useState(null);
  const { reset: resetSeats, setCurrentViewpoints } = useSeatManagerStore();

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
    setSelectedSeat(seat)
    seatManagerActions.getSeatViewpoints(seat.id);
  };

  const handleDeleteViewpoint = (seatId, viewpointIds) => {
    seatManagerActions.deleteSeatViewpoints(seatId, viewpointIds).then(() => {
      const {currentViewpoints} = useSeatManagerStore.getState()
      if (currentViewpoints.length === 0) {
        if (sectionId) {
          const numericSectionId = Number(sectionId);
          seatManagerActions.getSeatAsGrid(numericSectionId);
        }
        setIsModalOpen(false);
        setSelectedSeat(null);
      } 
    });
  }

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
    handleDeleteViewpoint,
    closeModal,
    viewpoints,
    selectedSeat,
    setSelectedSeat
  };
};
