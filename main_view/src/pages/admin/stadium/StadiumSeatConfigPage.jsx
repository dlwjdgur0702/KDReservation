// src/pages/admin/stadium/StadiumSeatConfigPage.jsx
import React, { useRef, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSeatManagerStore, seatManagerActions, useSeatManagerSelectors } from '@/store';
import SeatHeader from '../../../components/admins/stadium/seatConfig/SeatHeader';
import SeatControlPanel from '../../../components/admins/stadium/seatConfig/SeatControlPanel';
import SeatGrid from '../../../components/admins/stadium/seatConfig/SeatGrid';

const SeatAdminView = () => {
  const { sectionId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [currentSeatId, setCurrentSeatId] = useState(null);

  const rows = useSeatManagerSelectors.useNewRows();
  const adminMode = useSeatManagerSelectors.useAdminMode();
  const loading = useSeatManagerSelectors.useLoading();
  const reset = useSeatManagerSelectors.useReset();

  // const { rows, adminMode, selectedSeat, setSelectedSeat, toggleSeatActive, updateViewImage, reset } = useSeatManagerStore();
  

  // 컴포넌트 마운트 시 좌석 데이터 불러오기 및 언마운트 시 초기화
  useEffect(() => {
    if (sectionId) {
      seatManagerActions.getSeatAsGrid(Number(sectionId));
    }
    return () => reset();
  }, [sectionId, reset]);

  const handleSeatClick = (seatId, seatType) => {
    // const targetSeat = rows[rowName]?.[index];
    // if (!targetSeat) return;

    // if (adminMode === 'layout') {
    //   toggleSeatActive(rowName, index);
    // } else if (targetSeat.active) {
    //   setSelectedSeat({ rowName, index });
    //   fileInputRef.current?.click();
    // }

    // new Function: 좌석 클릭 시 해당 좌석의 ID와 타입을 전달
    if (adminMode === 'layout') {
      seatManagerActions.updateSeatType(seatId, seatType);
      return;
    } else {
      setCurrentSeatId(seatId);
      fileInputRef.current?.click();
    }
  };

  // 여러개 이미지를 업로드 합니다.
  const handleImagesUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0 || !currentSeatId) return;
    seatManagerActions.addSeatViewpoints(currentSeatId, files).then(() => {
      seatManagerActions.getSeatAsGrid(Number(sectionId));
    })
  };

  return (
    <div className="min-h-screen text-slate-200 p-6 lg:p-10 relative">
      <div className="max-w-[1600px] mx-auto h-full">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImagesUpload}
          className="hidden"
          accept="image/*"
          multiple
        />

        <SeatHeader id={sectionId} />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
          <SeatControlPanel sectionId={sectionId} />
          <SeatGrid rows={rows} loading={loading} adminMode={adminMode} id={sectionId} onSeatClick={handleSeatClick} />
        </div>
      </div>

      {/* 뒤로 가기 버튼 우측 하단으로 이동 */}
      <div className="fixed bottom-10 right-10 z-50">
        <button
          onClick={() => navigate(`/admin/stadiums/section/${sectionId}`)}
          className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full shadow-2xl transition-all text-slate-200 hover:text-white group"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-5 w-5 transition-transform group-hover:-translate-x-1" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="font-medium">구역 상세로 돌아가기</span>
        </button>
      </div>
    </div>
  );
};

export default SeatAdminView;
