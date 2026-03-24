// src/hooks/admin/useSeatAdmin.js
import { useRef, useEffect } from 'react';
import { useSeatStore } from '../../store/stadium/seatStore';

export const useSeatAdmin = () => {
  const fileInputRef = useRef(null);
  
  const { 
    rows, 
    adminMode, 
    selectedSeat, 
    setSelectedSeat, 
    toggleSeatActive, 
    updateViewImage,
    reset 
  } = useSeatStore();

  // 페이지 이탈 시 스토어 초기화
  useEffect(() => {
    return () => reset();
  }, [reset]);

  const handleSeatClick = (rowName, index) => {
    const targetSeat = rows[rowName][index];
    if (adminMode === 'layout') {
      toggleSeatActive(rowName, index);
    } else if (targetSeat.active) {
      setSelectedSeat({ rowName, index });
      fileInputRef.current?.click();
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && selectedSeat) {
      const imageUrl = URL.createObjectURL(file); 
      updateViewImage(selectedSeat.rowName, selectedSeat.index, imageUrl);
    }
    e.target.value = ''; 
  };

  return {
    fileInputRef,
    handleSeatClick,
    handleImageUpload
  };
};
