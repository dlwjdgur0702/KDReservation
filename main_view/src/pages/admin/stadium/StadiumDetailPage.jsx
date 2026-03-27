// src/pages/admin/stadium/StadiumDetailPage.jsx
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStadiumDetail } from '../../../hooks/admin/useStadiumDetail';
import { useStadiumStore } from '../../../store/stadium';
import { stadiumActions } from '../../../store/stadium/actions';
import StadiumInfoGrid from '../../../components/admins/stadium/StadiumInfoGrid';
import StadiumSectionList from '../../../components/admins/stadium/StadiumSectionList';
import { ChevronDown } from 'lucide-react';

const StadiumDetailPage = () => {
  const { stadiumId } = useParams();
  const navigate = useNavigate();
  const { stadium, sections, loading } = useStadiumDetail(stadiumId);

  const { stadiums } = useStadiumStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    // 만약 스토어에 구장 목록이 없다면 먼저 불러옵니다.
    if (!stadiums || stadiums.length === 0) {
      stadiumActions.fetchMyTeamStadiums();
    }
  }, []);

  useEffect(() => {
    // 1. 현재 주소에 ID가 없고 (/admin/stadiums)
    // 2. 구장 목록 데이터가 로드되었다면
    if (!stadiumId && stadiums && stadiums.length > 0) {

      // 3. 우선순위(priority 등)가 가장 낮은 숫자를 가진 구장 찾기
      // (이미 정렬되어 있다면 0번째, 아니라면 sort 사용)
      const topStadium = [...stadiums].sort((a, b) => a.priority - b.priority)[0];

      // 4. 해당 구장의 ID로 주소를 즉시 변경 (replace: true로 뒤로가기 방지)
      navigate(`/admin/stadiums/${topStadium.id}`, { replace: true });
    }
  }, [stadiumId, stadiums, navigate]);

  // 바깥 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalCalculatedSeats = useMemo(() => {
    return sections.reduce((total, section) => {
      let seatCount = 0;
      try {
        const storedData = localStorage.getItem(`seats_${section.id}`);
        if (storedData) {
          const rows = JSON.parse(storedData);
          Object.values(rows).forEach(row => {
            if (Array.isArray(row)) {
              seatCount += row.filter(seat => seat.active).length;
            }
          });
        } else {
          seatCount = section.seats || 0;
        }
      } catch (e) {
        seatCount = section.seats || 0;
      }
      return total + seatCount;
    }, 0);
  }, [sections]);

  const displayStadium = useMemo(() => {
    if (!stadium) return null;
    return { ...stadium, totalSeats: totalCalculatedSeats };
  }, [stadium, totalCalculatedSeats]);

  if (loading && !stadium) return <div className="p-8 text-center text-gray-400">로딩 중...</div>;
  if (!stadium) return <div className="p-8 text-center text-red-400">등록된 홈구장 정보가 없습니다.</div>;

  const handleAddSection = () => {
    // 1. URL 파라미터에 ID가 있는지 먼저 확인
    // 2. 없다면(기본 페이지라면) 스토어에 저장된 구장 목록 중 첫 번째 구장의 ID를 사용
    const currentId = stadiumId || (stadiums && stadiums.length > 0 ? stadiums[0].id : null);

    if (!currentId) {
      alert("구장 정보를 불러오는 중입니다. 잠시만 기다려주세요.");
      return;
    }
    navigate(`/admin/stadiums/${currentId}/section/add`);
  };

  return (
    <div className="p-8 min-h-screen text-white"> {/* 전체 배경색 건드리지 않음 */}
      <div className="flex justify-between items-start mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-8 bg-primary rounded-full shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
            <h2 className="text-3xl font-bold tracking-tight text-white">
              구장 <span className="text-primary">관리</span>
            </h2>
          </div>
          <p className="text-gray-400 ml-5 text-sm mb-5 font-medium">
            구장의 상세 정보와 구역별 설정을 관리합니다.
          </p>

          {/* 드롭다운 영역 */}
          <div className="relative ml-5" ref={dropdownRef}>
            {/* 드롭다운 버튼: StadiumInfoGrid와 동일한 스타일 */}
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="
                flex items-center justify-between w-64 
                bg-white/5 backdrop-blur-md border border-white/10 
                px-5 py-2.5 rounded-2xl text-sm transition-all
                hover:bg-white/10 hover:border-white/20
                shadow-lg
              "
            >
              <span className="font-bold text-white tracking-tight">
                {stadium?.name}
              </span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180 text-primary' : ''}`} />
            </button>

            {/* 드롭다운 목록: 카드 색상에 맞춰 투명하게 변경 */}
            {isDropdownOpen && (
              <div className="absolute top-[115%] left-0 z-50 w-64 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl py-2 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="px-5 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5 mb-1">
                  구장 목록
                </div>
                <div className="max-h-60 overflow-y-auto scrollbar-hide">
                  {stadiums?.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        navigate(`/admin/stadiums/${s.id}`);
                        setIsDropdownOpen(false);
                      }}
                      className={`
                        w-full text-left px-5 py-3.5 text-sm transition-all
                        ${s.id === stadiumId
                          ? 'text-primary bg-primary/10 font-bold'
                          : 'text-gray-300 hover:bg-white/10 hover:text-white'}
                      `}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleAddSection}
          className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2"
        >
          <span className="text-xl">+</span> 구역 추가
        </button>
      </div>

      <StadiumInfoGrid stadium={displayStadium} />
      <StadiumSectionList sections={sections} />
    </div>
  );
};

export default StadiumDetailPage;