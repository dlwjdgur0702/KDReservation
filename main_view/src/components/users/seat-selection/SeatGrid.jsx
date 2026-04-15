// src/components/users/seat-selection/SeatGrid.jsx
import SeatCard from './SeatCard';

/**
 * 좌석 그리드 컴포넌트
 *
 * rowY, colX 기반 그리드 레이아웃
 * - 통로(aisle), 기둥(pillar), 출입구(entrance) 포함
 * - 상태별 색상 표시
 *
 * @param {Function} onSeatToggle - 좌석 토글 핸들러
 * @param {Array<{color: string, text: string}>} legends - 범례 리스트 (최대 4개)
 */
const SeatGrid = ({ 
  seatRows = [],
  guideLength,
  onSeatToggle, 
  guideExsists = true,
  legends = [
    { color: 'bg-stone-200', text: '선택 가능' },
    { color: 'bg-emerald-500', text: '선택한 좌석' },
    { color: 'bg-red-200', text: '선택 중' },
    { color: 'bg-amber-200', text: '이미 예매됨' }
] }) => {
  if (seatRows.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-stone-500">좌석 정보가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-6">
      <div className="flex flex-col items-center gap-1">
        {/* 행 이름 표시 헤더 */}
        {guideExsists && (<div className="flex items-center gap-1 mb-2">
          <div className="w-8" /> 
          {Array.from({ length: guideLength }, (_, i) => (
            <div key={i} className="w-8 text-center text-xs text-stone-400">
              {i + 1}
            </div>
          ))}
        </div>)}
        
        {/* 좌석 그리드 */}
        {Object.entries(seatRows).map(([rowName, seats]) => (
          <div key={rowName} className="flex items-center gap-1">
            {/* 행 이름 */}
            {guideExsists && (
              <div className="w-8 text-center text-sm font-medium text-stone-600">
                {seats[0]?.rowName}
              </div>
            )}

            {/* 좌석들 */}
            {seats.map((seat, i) => {
              // const seat = seats.find((s) => s.colX === i + 1);
              if (!seat) {
                return <div key={`${rowY}-${i}`} className="w-8 h-8" />;
              }

              return (
                <SeatCard
                  key={`${seat.id}-${seat.rowY}-${seat.colX}`}
                  seat={seat}
                  onClick={() => onSeatToggle(seat)}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* 범례 */}
      {legends.length > 0 && (
        <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-stone-200">
          {legends.slice(0, 4).map((legend, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className={`w-6 h-6 ${legend.color} rounded`} />
              <span className="text-sm text-stone-600">{legend.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SeatGrid;
