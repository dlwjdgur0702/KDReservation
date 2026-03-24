// src/components/admins/stadium/SeatRowSetting.jsx
import React from 'react';

const SeatRowSetting = ({ rowName, count, onUpdate, onDelete }) => {
  return (
    <div className="flex items-center justify-between gap-2 p-2.5 bg-slate-800/50 rounded-xl border border-slate-700/50">
      <div className="flex items-center gap-3 flex-1">
        <span className="text-[#82b44a] font-bold w-4 text-sm">{rowName}</span>
        <div className="relative flex items-center">
          <input
            type="number"
            value={count}
            onChange={(e) => onUpdate(rowName, parseInt(e.target.value) || 0)}
            className="bg-slate-950/50 border border-slate-700 rounded-lg pl-3 pr-8 py-1 text-xs text-white w-20 focus:outline-none focus:border-[#82b44a] appearance-none"
          />
          <span className="absolute right-2 text-slate-500 text-[10px]">좌석</span>
        </div>
      </div>
      <button 
        onClick={() => onDelete(rowName)} 
        className="text-red-400/50 hover:text-red-400 text-[10px] font-medium transition-colors px-1"
      >
        삭제
      </button>
    </div>
  );
};

export default SeatRowSetting;
