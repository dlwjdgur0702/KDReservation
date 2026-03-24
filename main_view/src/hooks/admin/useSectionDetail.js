// src/hooks/admin/useSectionDetail.js
import { useState, useEffect } from 'react';
import { useSectionStore } from '../../store/stadium/sectionStore';

export const useSectionDetail = (sectionId) => {
  const { currentSection, fetchSectionDetail, loading, reset } = useSectionStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);

  // Mock seat rows - In reality, this should come from API via store
  const [rows] = useState({
    "A": Array.from({ length: 15 }, (_, i) => ({ id: i, active: true, viewImage: i === 2 ? 'https://images.unsplash.com/photo-1513106580661-8d21fd8e9b0d?q=80&w=2070' : null })),
    "B": Array.from({ length: 13 }, (_, i) => ({ id: i, active: true, viewImage: i === 5 ? 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=2073' : null })),
    "C": Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null }))
  });

  useEffect(() => {
    fetchSectionDetail(sectionId);
    return () => reset();
  }, [sectionId, fetchSectionDetail, reset]);

  const handleSeatClick = (rowName, index, seat) => {
    if (seat.viewImage) {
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
    isModalOpen,
    selectedSeat,
    handleSeatClick,
    closeModal
  };
};
