// src/components/admins/stadium/SeatControlPanel.jsx
import React from 'react';
import { useSeatStore } from '../../../store/stadium/seatStore';
import SeatRowSetting from './SeatRowSetting';

const SeatControlPanel = () => {
  const { rows, updateRowCount, deleteRow, addRow } = useSeatStore();

  return (
    <div className="xl:col-span-3">
      <div className="bg-slate-800/40 backdrop-blur-md p-6 rounded-2xl border border-slate-700/50 shadow-xl min-h-[400px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-white text-base">좌석 행 설정</h3>
          <span className="text-[10px] text-[#82b44a] bg-[#82b44a]/10 px-2 py-0.5 rounded-full border border-[#82b44a]/20 font-bold">Total {Object.keys(rows).length}</span>
        </div>
        <div className="space-y-3 mb-6">
          {Object.entries(rows).map(([name, seats]) => (
            <SeatRowSetting 
              key={name} 
              rowName={name} 
              count={seats.length} 
              onUpdate={updateRowCount} 
              onDelete={deleteRow} 
            />
          ))}
        </div>
        <button 
          onClick={addRow} 
          className="w-full py-3 bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/50 rounded-xl text-sm font-bold text-slate-300 transition-all"
        >
          + 행 추가하기
        </button>
      </div>
    </div>
  );
};

export default SeatControlPanel;
