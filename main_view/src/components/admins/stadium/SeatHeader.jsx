// src/components/admins/stadium/SeatHeader.jsx
import React from 'react';
import { useSeatStore } from '../../../store/stadium/seatStore';

const SeatHeader = ({ id }) => {
  const { adminMode, setAdminMode } = useSeatStore();

  return (
    <div className="flex justify-between items-start mb-12">
      <div className="pt-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">{id}번 구장 좌석 설정</h2>
        <p className="text-slate-400 text-sm mt-2 font-medium">좌석 활성화 여부와 시야 사진을 관리하세요.</p>
      </div>

      <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-slate-700/50 shadow-2xl">
        <button 
          onClick={() => setAdminMode('layout')} 
          className={`px-8 py-2.5 rounded-lg text-sm font-bold transition-all ${adminMode === 'layout' ? 'bg-[#82b44a] text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
        >
          좌석 모드
        </button>
        <button 
          onClick={() => setAdminMode('view')} 
          className={`px-8 py-2.5 rounded-lg text-sm font-bold transition-all ${adminMode === 'view' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
        >
          시야 모드
        </button>
      </div>
    </div>
  );
};

export default SeatHeader;
