import React from 'react';

const SeatStatusGrid = ({ rows, onSeatClick }) => {
  const hasSeats = Object.keys(rows).length > 0;
  const currentMax = hasSeats ? Math.max(...Object.values(rows).map(seats => seats.length)) : 0;

  // 공통 카드 스타일 정의 - 유저 테마 (밝은 배경)
  const cardStyle = "relative group overflow-hidden  border border-stone-200/60 p-8 transition-all";
 //min-h-[450px]
  if (!hasSeats) {
    return (
      <div className={`${cardStyle} flex flex-col items-center justify-center py-24 text-stone-500 gap-5`}>
        <span className="text-7xl opacity-30">🎫</span>
        <h3 className="text-2xl font-bold mb-4 text-center tracking-tight break-keep text-stone-600">
          등록된 좌석 정보가 없습니다.
        </h3>
      </div>
    );
  }
  
  return (
    <div className={cardStyle}>
      <div className="relative z-10">
        <div className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <h3 className="text-2xl font-bold flex items-center gap-3 tracking-tight text-stone-800">
            <div className="w-1.5 h-8 bg-[#4a7c59] rounded-full shadow-sm" />
            실시간 좌석 현황
          </h3>
          <div className="flex flex-wrap gap-3 text-xs text-stone-500 font-medium tracking-wide">
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-blue-500 rounded-sm shadow-sm" /> 사진 있음 (클릭)
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-[#4a7c59]/20 border border-[#4a7c59]/40 rounded-sm" /> 일반 좌석
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-stone-300/50 border border-stone-300/50 rounded-sm" /> 통로
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-orange-300/50 border border-orange-300/50 rounded-sm" /> 기둥
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-purple-300/50 border border-purple-300/50 rounded-sm" /> 출입구
            </div>
          </div>
        </div>

        <div className="mb-12 w-full flex flex-col items-center">
          <div className="w-3/4 py-2.5 bg-gradient-to-b from-[#4a7c59]/10 to-transparent border-t border-x border-[#4a7c59]/20 rounded-t-full text-center text-[#4a7c59]/60 text-[10px] tracking-[1em] font-bold uppercase">
            FIELD / STAGE
          </div>
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#4a7c59]/20 to-transparent" />
        </div>

        <div
          className="grid gap-4 mx-auto"
          style={{
            gridTemplateColumns: `50px repeat(${currentMax}, 38px)`,
            width: 'max-content'
          }}
        >
          {Object.entries(rows).map(([rowName, seats]) => {
            let seatCounter = 0;
            return (
              <React.Fragment key={rowName}>
                <div className="flex items-center justify-center font-bold text-stone-500 text-lg">
                  {rowName}
                </div>

                {seats.map((seat, i) => {
                  const isPhotoAvailable = seat.viewpoints && seat.viewpoints.length > 0;

                  // seatType에 따른 스타일 결정
                  const getSeatStyle = () => {
                    switch (seat.seatType) {
                      case 'regular':
                        return isPhotoAvailable
                          ? 'bg-blue-500 border-blue-400 text-white cursor-pointer hover:scale-110 hover:shadow-md hover:shadow-blue-500/30 shadow-sm active:scale-95'
                          : 'bg-[#4a7c59]/15 border-[#4a7c59]/30 text-[#3d6b4e]';
                      case 'aisle':
                        return 'bg-transparent border-transparent';
                      case 'pillar':
                        return 'bg-orange-200/50 border-orange-300/50 text-orange-600/60';
                      case 'entrance':
                        return 'bg-purple-200/50 border-purple-300/50 text-purple-600/60';
                      default:
                        return 'bg-stone-200/50 border-stone-300/50 text-stone-400/60';
                    }
                  };

                  const isActiveSeat = seat.seatType === 'regular';
                  if (isActiveSeat) seatCounter++;

                  return (
                    <div
                      key={i}
                      onClick={() => isActiveSeat && isPhotoAvailable && onSeatClick(rowName, i, seat)}
                      className={`w-[38px] h-[38px] rounded-md border flex items-center justify-center text-[11px] font-bold transition-all duration-200 relative ${getSeatStyle()}`}
                      title={isActiveSeat && isPhotoAvailable ? `${rowName}열 ${seatCounter}번 좌석 시야 보기` : ''}
                    >
                      {isActiveSeat ? seatCounter : ""}
                      {isActiveSeat && isPhotoAvailable && (
                        <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full animate-pulse shadow-sm" />
                      )}
                    </div>
                  );
                })}

                {Array.from({ length: currentMax - seats.length }).map((_, i) => (
                  <div key={`empty-${i}`} className="w-[38px] h-[38px]" />
                ))}
              </React.Fragment>
            );
          })}
        </div>

        <div className="mt-16 text-center text-[11px] text-stone-500 tracking-[0.15em] uppercase opacity-70 font-medium">
          * 파란색 좌석을 클릭하여 실제 경기장 시야를 확인하세요.
        </div>
      </div>

      {/* Subtle glow effect */}
      <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#4a7c59]/5 rounded-full blur-[80px] group-hover:bg-[#4a7c59]/10 transition-colors pointer-events-none" />
    </div>
  );
};

export default SeatStatusGrid;