// src/components/admins/stadium/ViewImageModal.jsx
import React from 'react';

const ViewImageModal = ({ isOpen, onClose, seatInfo }) => {
  if (!isOpen || !seatInfo) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-6 animate-in fade-in duration-300">
      <div className="relative bg-[#0a0b10] border border-white/5 w-full max-w-[1800px] h-[90vh] rounded-[3rem] overflow-hidden shadow-2xl flex animate-in zoom-in duration-300">
        
        {/* 이미지 영역 */}
        <div className="relative w-[70%] h-full bg-black flex items-center justify-center border-r border-white/5">
          {seatInfo.viewImage ? (
            <img 
              src={seatInfo.viewImage} 
              alt="Seat View" 
              className="w-full h-full object-cover transition-opacity duration-300"
            />
          ) : (
            <div className="text-gray-600 flex flex-col items-center gap-4">
              <span className="text-6xl opacity-30">🖼️</span>
              <span className="text-xl font-bold">등록된 이미지가 없습니다.</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none" />
        </div>

        {/* 정보 영역 */}
        <div className="w-[30%] h-full flex flex-col p-12 bg-[#101218]">
          <div className="flex justify-end mb-16">
            <button 
              onClick={onClose}
              className="w-14 h-14 bg-white/5 hover:bg-white/10 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all group active:scale-95"
            >
              <span className="text-3xl font-light group-hover:scale-110 transition-transform">✕</span>
            </button>
          </div>

          <div className="flex-grow flex flex-col justify-center gap-12">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 bg-primary rounded-full" />
                <span className="text-primary font-black text-lg tracking-widest uppercase">Seat View</span>
              </div>
              <h3 className="text-6xl font-black text-white leading-tight break-keep">
                {seatInfo.row}열 {seatInfo.index + 1}번 좌석 시야
              </h3>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-3xl p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-1.5 border-b border-white/10 pb-6">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Stadium</span>
                <span className="text-2xl font-black text-white">인천 SSG 랜더스 필드</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Section</span>
                <span className="text-2xl font-black text-white">내야 B4 구역</span>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-10 border-t border-white/5 text-center text-sm text-gray-600 tracking-widest uppercase opacity-60 break-all">
            HIT3 - Stadium Seat Management System
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewImageModal;
