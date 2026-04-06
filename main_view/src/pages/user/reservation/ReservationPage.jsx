import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Llogo from "@/assets/ssgLanders.png"; 
import Hlogo from "@/assets/hanhwaEagles.png"; 

const ReservationPage = () => {
  const { scheduleId } = useParams();
  const navigate = useNavigate();
  const [hoveredSection, setHoveredSection] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null); 
  const [selectedSeats, setSelectedSeats] = useState([]); 

  const [dummySeats, setDummySeats] = useState([]);

  const handleSectionClick = (sectionId, sectionName) => {
    setSelectedSection({ id: sectionId, name: sectionName });
    setSelectedSeats([]); 
    
    const newSeats = [];
    let seatIdCounter = 1;
    for (let r = 0; r < 10; r++) {
      const rowName = String.fromCharCode(65 + r);
      const rowSeats = [];
      for (let s = 1; s <= 15; s++) {
        rowSeats.push({
          id: (r * 15) + s, // 숫자로 된 ID 부여 (백엔드 Long 대응)
          seatNumber: s,
          rowName: rowName,
          status: Math.random() > 0.2 ? 'available' : 'sold',
          type: 'regular',
          price: 15000
        });
      }
      newSeats.push({ rowName, seats: rowSeats });
    }
    setDummySeats(newSeats);
  };

  const handleSeatToggle = (seat) => {
    if (seat.status !== 'available') return;
    
    setSelectedSeats(prev => {
      const isAlreadySelected = prev.find(s => s.id === seat.id);
      if (isAlreadySelected) {
        return prev.filter(s => s.id !== seat.id);
      } else {
        if (prev.length >= 4) {
          alert('최대 4매까지 선택 가능합니다.');
          return prev;
        }
        return [...prev, seat];
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#f8f6f2] text-stone-900 p-4 pt-24 pb-32 lg:p-8 lg:pt-32 lg:pb-32 overflow-x-hidden font-body-kr">
      <div className="max-w-[1800px] mx-auto">
        
        {/* 상단 헤더 섹션 */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 px-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-stone-800 italic tracking-tighter flex items-center gap-3 uppercase">
              <span className="text-[#4a7c59]">Reservation</span> 
              <span className="text-stone-300">/</span> 
              {selectedSection ? selectedSection.name : '구역을 선택하세요'}
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-4 text-[10px] text-stone-400 font-bold tracking-[0.2em] uppercase">
            <span>Incheon SSG Landers Field</span>
            <span className="w-1 h-1 bg-stone-300 rounded-full"></span>
            <span>Schedule #{scheduleId}</span>
          </div>
        </div>

        {/* 메인 스플릿 레이아웃 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch min-h-[650px]">
          
          {/* 왼쪽: 경기장 도면 */}
          <div className={`${selectedSection ? 'lg:col-span-5' : 'lg:col-span-12'} transition-all duration-700 ease-in-out`}>
            <div className="h-full bg-white rounded-[2.5rem] border border-stone-200 shadow-sm flex flex-col items-center justify-center p-6 lg:p-10 relative overflow-hidden group">
              
              {/* 경기장 SVG 도면 */}
              <div className="w-full max-w-2xl transform transition-transform duration-700 group-hover:scale-[1.01]">
                <svg viewBox="0 0 800 600" className="w-full h-auto drop-shadow-md">
                  {/* 필드/그라운드 배경 */}
                  <path d="M 400 500 L 250 350 A 250 250 0 0 1 550 350 Z" fill="#4a7c59" fillOpacity="0.05" className="pointer-events-none" />
                  
                  {/* 외야 */}
                  <path 
                    d="M 100 250 A 350 350 0 0 1 700 250 L 650 200 A 300 300 0 0 0 150 200 Z" 
                    className={`cursor-pointer transition-all duration-300 ${selectedSection?.id === 'outfield' ? 'fill-[#4a7c59]' : (hoveredSection === '외야석' ? 'fill-[#4a7c59]/60' : 'fill-stone-100')}`}
                    stroke="#e5e7eb" strokeWidth="2"
                    onMouseEnter={() => setHoveredSection('외야석')}
                    onMouseLeave={() => setHoveredSection(null)}
                    onClick={() => handleSectionClick('outfield', '외야 일반석')}
                  />
                  {/* 1루 (홈) */}
                  <path 
                    d="M 420 550 L 750 300 A 400 400 0 0 0 420 100 Z" 
                    className={`cursor-pointer transition-all duration-300 ${selectedSection?.id === 'home' ? 'fill-[#4a7c59]' : (hoveredSection === '1루 홈석' ? 'fill-[#4a7c59]/60' : 'fill-stone-100')}`}
                    stroke="#e5e7eb" strokeWidth="2"
                    onMouseEnter={() => setHoveredSection('1루 홈석')}
                    onMouseLeave={() => setHoveredSection(null)}
                    onClick={() => handleSectionClick('home', '1루 응원지정석')}
                  />
                  {/* 3루 (원정) */}
                  <path 
                    d="M 380 550 L 50 300 A 400 400 0 0 1 380 100 Z" 
                    className={`cursor-pointer transition-all duration-300 ${selectedSection?.id === 'away' ? 'fill-[#c4a66a]' : (hoveredSection === '3루 원정석' ? 'fill-[#c4a66a]/60' : 'fill-stone-100')}`}
                    stroke="#e5e7eb" strokeWidth="2"
                    onMouseEnter={() => setHoveredSection('3루 원정석')}
                    onMouseLeave={() => setHoveredSection(null)}
                    onClick={() => handleSectionClick('away', '3루 원정석')}
                  />
                </svg>
              </div>

              <div className="mt-8 text-center">
                <p className="text-stone-400 text-[10px] font-black tracking-[0.4em] uppercase">Stadium Section Map</p>
                {selectedSection && (
                  <button 
                    onClick={() => setSelectedSection(null)}
                    className="mt-6 px-6 py-2 bg-stone-100 text-stone-600 text-[10px] font-black rounded-full border border-stone-200 hover:bg-stone-200 transition-all uppercase tracking-widest italic"
                  >
                    View Full Map
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 오른쪽: 좌석 상세 (섹션 선택 시 표시) */}
          {selectedSection && (
            <div className="lg:col-span-7 transition-all duration-700 ease-in-out transform animate-fade-in-right">
              <div className="h-full bg-white rounded-[2.5rem] border border-stone-200 shadow-sm p-6 lg:p-10 flex flex-col">
                
                <div className="w-full py-2 mb-10 bg-stone-50 rounded-lg text-center text-[10px] font-bold tracking-[0.5em] text-stone-400 border border-stone-100 uppercase">
                  GROUND / FIELD DIRECTION
                </div>

                {/* 실제 좌석 그리드 영역 */}
                <div className="flex-1 overflow-auto custom-scrollbar pr-4">
                  <div className="min-w-[600px] pb-10">
                    <div className="space-y-3">
                      {dummySeats.map((row) => (
                        <div key={row.rowName} className="flex items-center gap-6">
                          <div className="w-10 h-10 flex items-center justify-center bg-stone-50 rounded-lg text-xs font-black text-stone-400 border border-stone-100">
                            {row.rowName}
                          </div>
                          <div className="flex gap-2.5">
                            {row.seats.map((seat) => (
                              <div
                                key={seat.id}
                                onClick={() => handleSeatToggle(seat)}
                                className={`w-9 h-9 rounded-md flex items-center justify-center text-[10px] font-bold cursor-pointer transition-all duration-200
                                  ${selectedSeats.find(s => s.id === seat.id) 
                                    ? 'bg-[#4a7c59] text-white scale-110 shadow-lg z-10' 
                                    : (seat.status === 'available' 
                                      ? 'bg-[#4a7c59]/5 text-[#4a7c59] border border-[#4a7c59]/20 hover:bg-[#4a7c59] hover:text-white hover:scale-105' 
                                      : 'bg-stone-100 text-stone-300 border border-stone-100 cursor-not-allowed opacity-50')
                                  }`}
                                title={`${row.rowName}열 ${seat.seatNumber}번`}
                              >
                                {seat.seatNumber}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 좌석 상태 범례 */}
                <div className="mt-6 flex gap-6 px-6 py-3 bg-stone-50 rounded-xl border border-stone-100 w-fit">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#4a7c59]/10 border border-[#4a7c59]/30 rounded-sm"></div>
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-tighter">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#4a7c59] rounded-sm"></div>
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-tighter">Selected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-stone-200 rounded-sm"></div>
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-tighter">Sold Out</span>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- 하단 고정 예매 정보 바 (Info Bar) --- */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-stone-200 p-4 lg:px-10 z-[100] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6 lg:gap-10">
          
          {/* 하단 좌측: 경기 정보 */}
          <div className="flex items-center gap-6">
            <div className="flex -space-x-4">
              <div className="w-14 h-14 rounded-full bg-white p-2.5 shadow-md z-10 border-4 border-[#f8f6f2] overflow-hidden">
                <img src={Llogo} alt="Home Team" className="w-full h-full object-contain" />
              </div>
              <div className="w-14 h-14 rounded-full bg-white p-2.5 shadow-md border-4 border-[#f8f6f2] overflow-hidden">
                <img src={Hlogo} alt="Away Team" className="w-full h-full object-contain" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-base lg:text-lg font-black italic tracking-tight text-stone-800">
                <span>SSG LANDERS</span>
                <span className="text-stone-300 font-bold px-1 uppercase text-xs not-italic">vs</span>
                <span>HANHWA EAGLES</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] lg:text-xs text-stone-400 font-bold tracking-widest mt-1 uppercase italic">
                <span>2026.04.06 MON 18:30</span>
                <span className="w-1.5 h-1.5 bg-stone-200 rounded-full"></span>
                <span>SSG Landers Field</span>
              </div>
            </div>
          </div>

          {/* 하단 중앙: 선택된 좌석 정보 */}
          <div className="flex-1 flex items-center justify-center min-w-[300px]">
            {selectedSeats.length > 0 ? (
              <div className="flex items-center gap-10 animate-fade-in-up">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-stone-400 font-black uppercase tracking-[0.2em] mb-1 italic">Section</span>
                  <span className="text-[#4a7c59] font-black tracking-tighter text-lg">{selectedSection.name}</span>
                </div>
                <div className="w-px h-10 bg-stone-100"></div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-stone-400 font-black uppercase tracking-[0.2em] mb-1 italic">Seats Selection</span>
                  <div className="flex gap-2 mt-1">
                    {selectedSeats.map(s => (
                      <span key={s.id} className="px-2.5 py-1 bg-[#4a7c59]/5 text-[#4a7c59] border border-[#4a7c59]/10 rounded text-[10px] font-black italic">
                        {s.rowName}-{s.seatNumber}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="w-px h-10 bg-stone-100"></div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-stone-400 font-black uppercase tracking-[0.2em] mb-1 italic">Ticket Count</span>
                  <span className="text-stone-800 font-black text-lg italic tracking-tighter">{selectedSeats.length}매</span>
                </div>
              </div>
            ) : (
              <div className="text-stone-300 font-black italic tracking-[0.4em] text-[10px] uppercase">
                Please select your seats on the grid
              </div>
            )}
          </div>

          {/* 하단 우측: 결제하기 버튼 */}
          <div className="flex items-center gap-8">
            <div className="text-right">
              <span className="text-[10px] text-stone-400 font-black block mb-1 uppercase italic tracking-widest">Total Amount</span>
              <span className="text-3xl font-black text-[#4a7c59] italic tracking-tighter">
                {(selectedSeats.length * 15000).toLocaleString()}<span className="text-sm ml-1 not-italic text-stone-400">원</span>
              </span>
            </div>
            <button 
              disabled={selectedSeats.length === 0}
              onClick={() => navigate('/tickets/payment', { state: { selectedSeats, scheduleId, selectedSection } })}
              className={`px-14 py-4 rounded-2xl font-black text-sm tracking-widest uppercase italic shadow-lg transition-all active:scale-95 duration-300
                ${selectedSeats.length > 0 
                  ? 'bg-[#4a7c59] text-white hover:bg-[#3d664a] shadow-[#4a7c59]/20' 
                  : 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                }`}
            >
              PAYMENT NOW
            </button>
          </div>
        </div>
      </div>

      {/* 스타일 및 애니메이션 */}
      <style jsx>{`
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-right { animation: fade-in-right 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in-up { animation: fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
      `}</style>
    </div>
  );
};

export default ReservationPage;
