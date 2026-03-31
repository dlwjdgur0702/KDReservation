// src/pages/admin/stadium/StadiumSeatConfigPage.jsx
import React, { useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSeatManagerStore, seatManagerActions, useSeatManagerSelectors } from '@/store';
import SeatHeader from '../../../components/admins/stadium/seatConfig/SeatHeader';
import SeatControlPanel from '../../../components/admins/stadium/seatConfig/SeatControlPanel';
import SeatGrid from '../../../components/admins/stadium/seatConfig/SeatGrid';

const SeatAdminView = () => {
  const { sectionId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { rows, adminMode, selectedSeat, setSelectedSeat, toggleSeatActive, updateViewImage, reset } = useSeatManagerStore();
  const loading = useSeatManagerSelectors.useLoading();

  // 컴포넌트 마운트 시 좌석 데이터 불러오기 및 언마운트 시 초기화
  useEffect(() => {
    if (sectionId) {
      seatManagerActions.fetchSeatsForSection(Number(sectionId));
    }
    return () => reset();
  }, [sectionId, reset]);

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

  return (
    <div className="min-h-screen text-slate-200 p-6 lg:p-10 relative">
      <div className="max-w-[1600px] mx-auto h-full">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          className="hidden"
          accept="image/*"
        />

        <SeatHeader id={sectionId} />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
          <SeatControlPanel />
          <SeatGrid id={sectionId} onSeatClick={handleSeatClick} />
        </div>
      </div>

    </div>
  );
};

export default SeatAdminView;
