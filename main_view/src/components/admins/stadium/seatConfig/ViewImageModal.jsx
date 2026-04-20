// src/components/admins/stadium/ViewImageModal.jsx
import { useState } from 'react';
import { getImageUrl, getThumbnailUrl } from '@/apis/common';

const ViewImageModal = ({ seat, canEdit, onDelete, isOpen, onClose, viewpoints }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [thumbnailErrors, setThumbnailErrors] = useState({});

  if (!isOpen) return null;

  const currentViewpoint = viewpoints?.[currentIndex];
  const hasImages = viewpoints && viewpoints.length > 0;

  const handleThumbnailError = (idx) => {
    setThumbnailErrors(prev => ({ ...prev, [idx]: true }));
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? viewpoints.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === viewpoints.length - 1 ? 0 : prev + 1));
  };

  const getImageSrc = (viewpoint) => {
    return viewpoint?.image?.storedName
      ? getImageUrl(viewpoint.image.storedName)
      : '';
  };

  const getThumbnailSrc = (viewpoint) => {
    return viewpoint?.image?.storedName
      ? getThumbnailUrl(viewpoint.image.storedName)
      : '';
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-6 animate-in fade-in duration-300">
      <div className="relative bg-[#0a0b10] border border-white/5 w-full max-w-[1800px] h-[90vh] rounded-[3rem] overflow-hidden shadow-2xl flex animate-in zoom-in duration-300">

        {/* 이미지 영역 */}
        <div className="relative w-[70%] h-full bg-black flex items-center justify-center border-r border-white/5">
          {hasImages && currentViewpoint?.image ? (
            <>
              <img
                src={getImageSrc(currentViewpoint)}
                alt={`Viewpoint ${currentIndex + 1}`}
                className="w-full h-full object-contain transition-opacity duration-300"
              />
              {/* 네비게이션 버튼 */}
              <button
                onClick={goToPrevious}
                className="absolute left-6 top-1/2 -translate-y-1/2 w-16 h-16 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all active:scale-95"
              >
                <span className="text-3xl">←</span>
              </button>
              <button
                onClick={goToNext}
                className="absolute right-6 top-1/2 -translate-y-1/2 w-16 h-16 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all active:scale-95"
              >
                <span className="text-3xl">→</span>
              </button>
              {/* 인덱스 표시 */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-6 py-3 rounded-full">
                <span className="text-white font-bold">
                  {currentIndex + 1} / {viewpoints.length}
                </span>
              </div>
            </>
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
                뷰포인트 {currentIndex + 1}
              </h3>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-3xl p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-1.5 border-b border-white/10 pb-6">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Total</span>
                <span className="text-2xl font-black text-white">{viewpoints?.length || 0}개</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Current</span>
                <span className="text-2xl font-black text-white">{currentIndex + 1}번째</span>
              </div>
            </div>

            {/* 썸네일 리스트 */}
            {hasImages && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">All Views</span>
                  {canEdit && (
                    <button
                    onClick={() => onDelete(seat.id, [currentViewpoint.id])}
                    disabled={!canEdit}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                      canEdit
                        ? 'bg-red-500/20 hover:bg-red-500/30 text-red-400 active:scale-95'
                        : 'bg-white/5 text-gray-600 cursor-not-allowed'
                    }`}
                  >
                    삭제
                  </button>
                  )}
                  
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {viewpoints.map((vp, idx) => (
                    <button
                      key={vp.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                        idx === currentIndex
                          ? 'border-primary scale-105'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={getThumbnailSrc(vp)}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={() => handleThumbnailError(idx)}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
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
