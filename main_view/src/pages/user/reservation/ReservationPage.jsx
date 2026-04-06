import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Llogo from "@/assets/ssgLanders.png"; 
import Hlogo from "@/assets/hanhwaEagles.png"; 
import { matchScheduleApi } from '@/apis/matchSchedule';
import { seatSectionApi } from '@/apis/seatSection';
import { scheduleSeatApi } from '@/apis/scheduleSeat';

const ReservationPage = () => {
  const { scheduleId } = useParams();
  const navigate = useNavigate();
  
  const [matchDetail, setMatchDetail] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [hoveredSection, setHoveredSection] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null); 
  const [selectedSeats, setSelectedSeats] = useState([]); 
  const [seatData, setSeatStatus] = useState([]); // 실제 좌석 데이터

  // 1. 경기 정보 및 구역 목록 로드
  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);
        
        // --- API 호출 주석 처리 ---
        /*
        const detail = await matchScheduleApi.getScheduleDetail(scheduleId);
        setMatchDetail(detail);

        if (detail.match && detail.match.stadium) {
          const stadiumId = detail.match.stadium.id;
          const sectionList = await seatSectionApi.getSectionsByStadium(stadiumId);
          setSections(sectionList);
        } else {
          alert('해당 경기의 구장 정보가 등록되지 않았습니다.');
          navigate(-1);
        }
        */

        // --- 더미 데이터 추가 ---
        const dummyMatchDetail = {
          id: scheduleId,
          match: {
            stadium: {
              id: 1,
              stadiumName: "인천 SSG 랜더스필드"
            },
            homeTeam: { name: "SSG 랜더스" },
            awayTeam: { name: "한화 이글스" }
          },
          matchDate: "2026-04-06T18:30:00"
        };
        setMatchDetail(dummyMatchDetail);

        const dummySections = [
          { id: 1, name: "1층 테이블석", price: 40000 },
          { id: 2, name: "2층 내야석", price: 15000 },
          { id: 3, name: "외야석", price: 10000 },
          { id: 4, name: "그린존", price: 12000 },
          { id: 5, name: "홈런커플존", price: 25000 }
        ];
        setSections(dummySections);

      } catch (error) {
        console.error('Error fetching match data:', error);
        alert('경기 정보를 불러오는 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    if (scheduleId) initData();
  }, [scheduleId, navigate]);

  // 2. 구역 클릭 시 좌석 현황 로드
  const handleSectionClick = async (section) => {
    try {
      setSelectedSection(section);
      setSelectedSeats([]); 
      
      // --- API 호출 주석 처리 ---
      /*
      const seats = await scheduleSeatApi.getSeatsStatus(scheduleId, section.id);
      */

      // --- 좌석 더미 데이터 생성 ---
      const generateDummySeats = (sectionId) => {
        const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
        const seatsPerRow = 15;
        const dummySeats = [];
        
        rows.forEach((rowName, rowIndex) => {
          for (let i = 1; i <= seatsPerRow; i++) {
            // ID를 숫자로 변경 (예: 섹션1, A열(0), 1번 -> 1001)
            const numericId = (Number(sectionId) * 1000) + (rowIndex * 100) + i;
            dummySeats.push({
              id: numericId,
              rowName: rowName,
              seatNumber: i,
              status: Math.random() > 0.2 ? 'available' : 'sold',
              price: section.price
            });
          }
        });
        return dummySeats;
      };

      const seats = generateDummySeats(section.id);
      
      // 행별로 그룹화 (그리드 표시용)
      const groupedSeats = seats.reduce((acc, seat) => {
        const row = seat.rowName;
        if (!acc[row]) acc[row] = [];
        acc[row].push(seat);
        return acc;
      }, {});

      const formattedSeats = Object.keys(groupedSeats).sort().map(rowName => ({
        rowName,
        seats: groupedSeats[rowName].sort((a, b) => a.seatNumber - b.seatNumber)
      }));

      setSeatStatus(formattedSeats);
    } catch (error) {
      console.error('Error fetching seat status:', error);
      alert('좌석 현황을 불러오는 중 오류가 발생했습니다.');
    }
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

  if (loading) {
    return <div className="min-h-screen bg-[#f8f6f2] flex items-center justify-center font-bold">LOADING MATCH DATA...</div>;
  }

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
            <span>{matchDetail?.match?.stadium?.stadiumName || 'Incheon SSG Landers Field'}</span>
            <span className="w-1 h-1 bg-stone-300 rounded-full"></span>
            <span>Schedule #{scheduleId}</span>
          </div>
        </div>

        {/* 메인 스플릿 레이아웃 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch min-h-[650px]">
          
          {/* 왼쪽: 경기장 구역 목록 및 지도 */}
          <div className={`${selectedSection ? 'lg:col-span-5' : 'lg:col-span-12'} transition-all duration-700 ease-in-out`}>
            <div className="h-full bg-white rounded-[2.5rem] border border-stone-200 shadow-sm flex flex-col p-6 lg:p-10 relative overflow-hidden group">
              
              <div className="mb-8 flex flex-wrap gap-3">
                {sections.map(section => (
                  <button
                    key={section.id}
                    onClick={() => handleSectionClick(section)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-all
                      ${selectedSection?.id === section.id 
                        ? 'bg-[#4a7c59] text-white border-[#4a7c59]' 
                        : 'bg-stone-50 text-stone-500 border-stone-200 hover:border-[#4a7c59] hover:text-[#4a7c59]'
                      }`}
                  >
                    {section.name} (₩{section.price?.toLocaleString()})
                  </button>
                ))}
              </div>

              {/* 경기장 SVG 도면 (더미 대신 목록 선택 위주로 먼저 구성) */}
              <div className="flex-1 flex flex-col items-center justify-center opacity-40">
                <p className="text-stone-300 font-black italic tracking-widest text-4xl mb-4">MAP AREA</p>
                <p className="text-stone-400 text-xs uppercase font-bold tracking-[0.3em]">Stadium Map visualization here</p>
              </div>

              {selectedSection && (
                <div className="mt-8 text-center">
                  <button 
                    onClick={() => setSelectedSection(null)}
                    className="px-6 py-2 bg-stone-100 text-stone-600 text-[10px] font-black rounded-full border border-stone-200 hover:bg-stone-200 transition-all uppercase tracking-widest italic"
                  >
                    Back to Section List
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 오른쪽: 좌석 상세 (섹션 선택 시 표시) */}
          {selectedSection && (
            <div className="lg:col-span-7 transition-all duration-700 ease-in-out transform animate-fade-in-right">
              <div className="h-full bg-white rounded-[2.5rem] border border-stone-200 shadow-sm p-6 lg:p-10 flex flex-col">
                
                <div className="w-full py-2 mb-10 bg-stone-50 rounded-lg text-center text-[10px] font-bold tracking-[0.5em] text-stone-400 border border-stone-100 uppercase">
                  {selectedSection.name} - SEAT AVAILABILITY
                </div>

                {/* 실제 좌석 그리드 영역 */}
                <div className="flex-1 overflow-auto custom-scrollbar pr-4">
                  <div className="min-w-[600px] pb-10">
                    <div className="space-y-3">
                      {seatData.map((row) => (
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
                <img src={Llogo} alt="Home" className="w-full h-full object-contain" />
              </div>
              <div className="w-14 h-14 rounded-full bg-white p-2.5 shadow-md border-4 border-[#f8f6f2] overflow-hidden">
                <img src={Hlogo} alt="Away" className="w-full h-full object-contain" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-base lg:text-lg font-black italic tracking-tight text-stone-800 uppercase">
                <span>{matchDetail?.match?.homeTeam?.name || 'Home Team'}</span>
                <span className="text-stone-300 font-bold px-1 uppercase text-xs not-italic">vs</span>
                <span>{matchDetail?.match?.awayTeam?.name || 'Away Team'}</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] lg:text-xs text-stone-400 font-bold tracking-widest mt-1 uppercase italic">
                <span>{matchDetail?.matchDate ? new Date(matchDetail.matchDate).toLocaleString() : 'Loading Date...'}</span>
                <span className="w-1.5 h-1.5 bg-stone-200 rounded-full"></span>
                <span>{matchDetail?.match?.stadium?.stadiumName}</span>
              </div>
            </div>
          </div>

          {/* 하단 중앙: 선택된 좌석 정보 */}
          <div className="flex-1 flex items-center justify-center min-w-[300px]">
            {selectedSeats.length > 0 ? (
              <div className="flex items-center gap-10 animate-fade-in-up">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-stone-400 font-black uppercase tracking-[0.2em] mb-1 italic">Section</span>
                  <span className="text-[#4a7c59] font-black tracking-tighter text-lg">{selectedSection?.name}</span>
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
                {sections.length > 0 ? 'Select a section and your seats' : 'Home game checking...'}
              </div>
            )}
          </div>

          {/* 하단 우측: 결제하기 버튼 */}
          <div className="flex items-center gap-8">
            <div className="text-right">
              <span className="text-[10px] text-stone-400 font-black block mb-1 uppercase italic tracking-widest">Total Amount</span>
              <span className="text-3xl font-black text-[#4a7c59] italic tracking-tighter">
                {selectedSeats.reduce((sum, s) => sum + (s.price || 0), 0).toLocaleString()}<span className="text-sm ml-1 not-italic text-stone-400">원</span>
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
