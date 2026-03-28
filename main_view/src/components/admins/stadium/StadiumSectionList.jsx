// src/components/admins/stadium/StadiumSectionList.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const StadiumSectionItem = ({ section }) => {
  const navigate = useNavigate();
  const [seatCount, setSeatCount] = useState(0);

  useEffect(() => {
    try {
      const storedData = localStorage.getItem(`seats_${section.id}`);
      if (storedData) {
        const rows = JSON.parse(storedData);
        let count = 0;
        Object.values(rows).forEach(row => {
          if (Array.isArray(row)) {
            count += row.filter(seat => seat.active).length;
          }
        });
        setSeatCount(count);
      } else {
        // 저장된 데이터가 없으면 기본값 (API에서 온 값이 있다면 그것을 사용, 없으면 0)
        setSeatCount(section.stadium?.totalSeats || 0);
      }
    } catch (e) {
      console.error("좌석 데이터 파싱 오류", e);
      setSeatCount(section.stadium?.totalSeats || 0);
    }
  }, [section.id, section.stadium?.totalSeats]);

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
            <p className="text-xl font-black text-white">{seatCount}석</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Price</p>
            <p className="text-xl font-black text-primary italic">₩{section.price.toLocaleString()}</p>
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
