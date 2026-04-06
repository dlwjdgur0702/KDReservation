import React from 'react';

const SeatStatusGrid = ({ rows, onSeatClick }) => {
  const hasSeats = Object.keys(rows).length > 0;
  const currentMax = hasSeats ? Math.max(...Object.values(rows).map(seats => seats.length)) : 0;

  // 공통 카드 스타일 정의
  const cardStyle = "relative group overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 rounded-[3rem] p-12 shadow-2xl min-h-[450px] transition-all";

  if (!hasSeats) {
    return (
      <div className={`${cardStyle} flex flex-col items-center justify-center py-24 text-gray-600 gap-5`}>
        <span className="text-7xl opacity-20">🎫</span>
        <h3 className="text-2xl font-black mb-4 text-center tracking-tight break-keep text-gray-500">
          등록된 좌석 정보가 없습니다.
        </h3>
      </div>
    );
  }
  
  return (
    <div className={cardStyle}>
      <div className="relative z-10">
        <div className="mb-12 flex justify-between items-end">
          <h3 className="text-2xl font-black flex items-center gap-3 tracking-tighter text-white">
            <div className="w-1.5 h-8 bg-primary rounded-full shadow-[0_0_15px_rgba(34,197,94,0.4)]" />
            실시간 좌석 현황
          </h3>
          <div className="flex gap-4 text-xs text-gray-400 font-medium uppercase tracking-wider flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-orange-500 rounded-sm shadow-[0_0_10px_rgba(249,115,22,0.3)]" /> 시야 방해석
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-blue-600 rounded-sm shadow-[0_0_10px_rgba(59,130,246,0.3)]" /> 사진 있음 (클릭)
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-primary/20 border border-primary/40 rounded-sm" /> 일반 좌석
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-gray-500/30 border border-gray-500/30 rounded-sm" /> 통로
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-orange-500/40 border border-orange-500/40 rounded-sm" /> 기둥
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-purple-500/40 border border-purple-500/40 rounded-sm" /> 출입구
            </div>
          </div>
        </div>

        <div className="mb-14 w-full flex flex-col items-center">
          <div className="w-3/4 py-2.5 bg-gradient-to-b from-primary/15 to-transparent border-t border-x border-primary/25 rounded-t-full text-center text-primary/50 text-[10px] tracking-[1.2em] font-black uppercase">
            FIELD / STAGE
          </div>
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>

        <div
          className="grid gap-5 mx-auto"
          style={{
            gridTemplateColumns: `50px repeat(${currentMax}, 38px)`,
            width: 'max-content'
          }}
        >
          {Object.entries(rows).map(([rowName, seats]) => {
            let seatCounter = 0;
            return (
              <React.Fragment key={rowName}>
                <div className="flex items-center justify-center font-black text-gray-500 text-xl">
                  {rowName}
                </div>

                {seats.map((seat, i) => {
                  const isPhotoAvailable = seat.viewpoints && seat.viewpoints.length > 0;

                  // seatType에 따른 스타일 결정
                  const getSeatStyle = () => {
                    switch (seat.seatType) {
                      case 'regular':
                        return isPhotoAvailable
                          ? 'bg-blue-600 border-blue-400 text-white cursor-pointer hover:scale-115 hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] shadow-xl active:scale-95'
                          : 'bg-primary/20 border-primary/40 text-primary/80';
                      case 'aisle':
                        return 'bg-gray-500/20 border-gray-500/30 text-gray-500/50';
                      case 'pillar':
                        return 'bg-orange-500/25 border-orange-500/40 text-orange-400/60';
                      case 'entrance':
                        return 'bg-purple-500/25 border-purple-500/40 text-purple-400/60';
                      default:
                        return 'bg-white/5 border-white/5 text-gray-700/30';
                    }
                  };

                  const isActiveSeat = seat.seatType === 'regular';
                  if (isActiveSeat) seatCounter++;

                  return (
                    <div
                      key={i}
                      onClick={() => isActiveSeat && isPhotoAvailable && onSeatClick(rowName, i, seat)}
                      className={`w-[38px] h-[38px] rounded-lg border flex items-center justify-center text-[11px] font-black transition-all duration-300 relative ${getSeatStyle()}`}
                      title={isActiveSeat && isPhotoAvailable ? `${rowName}열 ${seatCounter}번 좌석 시야 보기` : ''}
                    >
                      {isActiveSeat ? seatCounter : ""}
                      {isActiveSeat && isPhotoAvailable && (
                        <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full animate-pulse shadow-md" />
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

        <div className="mt-20 text-center text-[11px] text-gray-500 tracking-[0.2em] uppercase opacity-60 font-bold">
          * 파란색 좌석을 클릭하여 실제 경기장 시야를 압도적인 크기로 확인하세요.
        </div>
      </div>

      <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-primary/5 rounded-full blur-[100px] group-hover:bg-primary/10 transition-colors pointer-events-none" />
    </div>
  );
};

export default SeatStatusGrid;