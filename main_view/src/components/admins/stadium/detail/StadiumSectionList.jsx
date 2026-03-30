// src/components/admins/stadium/StadiumSectionList.jsx
import React, { useMemo } from 'react'; // 💡 useMemo를 추가하고 사용하지 않는 useState, useEffect는 제거합니다.
import { useNavigate } from 'react-router-dom';

const StadiumSectionItem = ({ section }) => {
  const navigate = useNavigate();

  console.log(`${section.name} 데이터 확인:`, {
    seatsLength: section.seats?.length,
    firstSeatActive: section.seats?.[0]?.active,
    capacity: section.capacity
  });

  // 💡 active가 true인 좌석만 필터링하여 실시간 개수를 계산합니다.
  const displaySeatCount = useMemo(() => {
    if (section.seats && Array.isArray(section.seats) && section.seats.length > 0) {
      // API 응답에 따라 'true' 문자열이 올 수도 있으므로 두 경우 모두 체크합니다.
      return section.seats.filter(seat => seat.active === true || seat.active === "true").length;
    }

    // 상세 좌석 데이터가 없을 경우 백엔드에서 준 기본 capacity를 사용합니다.
    return section.capacity || 0;
  }, [section]);

  return (
    <div
      onClick={() => navigate(`/admin/stadiums/section/${section.id}`)}
      className="group bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] flex items-center justify-between hover:border-primary/30 transition-all shadow-xl cursor-pointer"
    >
      <div className="flex items-center gap-16">
        <div className="relative w-40 h-28 bg-dark-bg rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden group-hover:border-primary/20">
          <span className="text-gray-600 font-bold tracking-widest uppercase italic">Photo</span>
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-16 gap-y-4">
          <div className="space-y-1">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Section</p>
            <p className="text-xl font-black text-white">{section.name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Capacity</p>
            {/* 💡 계산된 실시간 좌석수가 적용됩니다. (이제 60석이 아닌 54석!) */}
            <p className="text-xl font-black text-white">{displaySeatCount}석</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Price</p>
            <p className="text-xl font-black text-primary italic">₩{section.price?.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <p className="text-xl font-black text-white">{section.status}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="pr-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-primary">
        <span className="text-2xl">→</span>
      </div>
    </div>
  );
};

const StadiumSectionList = ({ sections }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-white/90 mb-4 px-1">등록된 구역 정보</h3>
      {sections.map((section) => (
        <StadiumSectionItem key={section.id} section={section} />
      ))}
    </div>
  );
};

export default StadiumSectionList;