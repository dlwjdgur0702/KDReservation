// src/hooks/admin/useSeatAdmin.js
import { useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom'; // useParams import
import { useSeatStore } from '../../store/stadium/seatStore';

export const useSeatAdmin = () => {
  const navigate = useNavigate();
  const { sectionId } = useParams(); // URL 파라미터에서 id(sectionId) 가져오기
  const fileInputRef = useRef(null);
  
  const { 
    rows, 
    adminMode, 
    selectedSeat, 
    setSelectedSeat, 
    toggleSeatActive, 
    updateViewImage,
    saveLayout,
    fetchSeatsForSection, // 좌석 조회 액션 가져오기
    reset 
  } = useSeatStore();

  // 컴포넌트 마운트 시 좌석 데이터 불러오기 및 언마운트 시 초기화
  useEffect(() => {
    if (sectionId) {
      fetchSeatsForSection(sectionId);
    }
    return () => reset();
  }, [sectionId, fetchSeatsForSection, reset]);

  const handleSeatClick = (rowName, index) => {
    const targetSeat = rows[rowName]?.[index];
    if (!targetSeat) return;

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

  const handleSaveLayout = async (sectionId) => {
    const layoutData = { ...rows }; // 현재 스토어의 rows 데이터를 가져옴
    const success = await saveLayout(sectionId, layoutData); 

    if (success) {
      alert('좌석 설정이 성공적으로 저장되었습니다.');
      navigate(-1); // 이전 페이지(섹션 상세)로 이동
    } else {
      alert('좌석 설정 저장에 실패했습니다. 다시 시도해주세요.');
    }
  };

  return {
    fileInputRef,
    handleSeatClick,
    handleImageUpload,
    handleSaveLayout
  };
};
