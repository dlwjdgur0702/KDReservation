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
          <div className="flex gap-5 text-xs text-gray-400 font-medium uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-orange-500 rounded-sm shadow-[0_0_10px_rgba(249,115,22,0.3)]" /> 시야 방해석
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-blue-600 rounded-sm shadow-[0_0_10px_rgba(59,130,246,0.3)]" /> 사진 있음 (클릭)
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-primary/20 border border-primary/40 rounded-sm" /> 일반 좌석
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
                  // 💡 핵심 수정 부분: hasViewpoint가 true이거나 viewImage가 있으면 파란색으로 처리!
                  const isPhotoAvailable = seat.hasViewpoint === true || !!seat.viewImage;
                  const isObstructed = seat.isObstructed === true || seat.obstructed === true;
                  if (seat.active) seatCounter++;

                  return (
                    <div
                      key={i}
                      onClick={() => seat.active && onSeatClick(rowName, i, seat)}
                      className={`w-[38px] h-[38px] rounded-lg border flex items-center justify-center text-[11px] font-black transition-all duration-300 relative ${!seat.active
                          ? 'bg-white/5 border-white/5 text-gray-700 opacity-10 pointer-events-none'
                          : isPhotoAvailable
                            ? isObstructed
                              ? 'bg-orange-500 border-orange-300 text-white cursor-pointer hover:scale-115 hover:shadow-[0_0_25px_rgba(249,115,22,0.5)] shadow-xl active:scale-95' // ⚠️ 시야 방해석 (주황색)
                              : 'bg-blue-600 border-blue-400 text-white cursor-pointer hover:scale-115 hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] shadow-xl active:scale-95' // ✅ 일반 사진석 (파란색)
                            : 'bg-primary/10 border-primary/30 text-primary/70 opacity-60 pointer-events-none'
                        }`}
                      title={seat.active && isPhotoAvailable ? `${rowName}열 ${seatCounter}번 좌석 시야 보기${isObstructed ? ' (시야 방해 있음)' : ''}` : ''}
                    >
                      {seat.active ? seatCounter : ""}
                      {isPhotoAvailable && (
                        <div className={`absolute top-1 right-1 w-2 h-2 rounded-full animate-pulse shadow-md ${isObstructed ? 'bg-red-500' : 'bg-white'}`} />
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