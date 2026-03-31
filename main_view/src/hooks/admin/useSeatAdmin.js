// src/hooks/admin/useSeatAdmin.js
import { useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom'; 
import { useSeatManagerStore, seatManagerActions } from '@/store';

export const useSeatAdmin = () => {
  const navigate = useNavigate();
  const { sectionId } = useParams(); 
  const fileInputRef = useRef(null);
  
  const { 
    rows, 
    adminMode, 
    selectedSeat, 
    setSelectedSeat, 
    toggleSeatActive, 
    updateViewImage,
    loading,
    error,
    isObstructedMode,
    toggleObstructedStatus, // 스토어에서 직접 가져옴
    reset 
  } = useSeatManagerStore();

  // 컴포넌트 마운트 시 좌석 데이터 불러오기 및 언마운트 시 초기화
  useEffect(() => {
    if (sectionId) {
      seatManagerActions.fetchSeatsForSection(sectionId)
    }
    return () => reset();
  }, [sectionId, reset]);

  const handleSeatClick = (rowName, index) => {
    const targetSeat = rows[rowName]?.[index];
    if (!targetSeat) return;

    if (adminMode === 'layout') {
      toggleSeatActive(rowName, index);
    } else if (adminMode === 'view') {
      if (targetSeat.seatType !== 'regular') return;

      if (isObstructedMode) {
        // 스토어 액션 직접 호출
        toggleObstructedStatus(rowName, index);
      } else {
        setSelectedSeat({ rowName, index });
        fileInputRef.current?.click();
      }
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
    loading,
    error,
    fileInputRef,
    handleSeatClick,
    handleImageUpload
  };
};
