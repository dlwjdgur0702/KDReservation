// src/pages/admin/stadium/StadiumDetailPage.jsx
import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStadiumDetail } from '../../../hooks/admin/useStadiumDetail';
import StadiumInfoGrid from '../../../components/admins/stadium/StadiumInfoGrid';
import StadiumSectionList from '../../../components/admins/stadium/StadiumSectionList';

const StadiumDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { stadium, sections, loading } = useStadiumDetail(id);

  // 모든 섹션의 좌석 수 합산 계산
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

  // stadium 객체의 totalSeats를 계산된 값으로 덮어쓴 새로운 객체 생성
  const displayStadium = useMemo(() => {
    if (!stadium) return null;
    return { ...stadium, totalSeats: totalCalculatedSeats };
  }, [stadium, totalCalculatedSeats]);

  if (loading && !stadium) return <div className="p-8 text-center text-gray-400">로딩 중...</div>;
  if (!stadium) return <div className="p-8 text-center text-red-400">등록된 홈구장 정보가 없습니다.</div>;

  return (
    <div className="p-8 min-h-screen text-white">
      <div className="flex justify-between items-end mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-8 bg-primary rounded-full" />
            <h2 className="text-3xl font-bold tracking-tight text-white">
              구장 <span className="text-primary">관리</span>
            </h2>
          </div>
          <p className="text-gray-400 ml-5 text-sm">구장의 상세 정보와 구역별 설정을 관리합니다.</p>
        </div>
        <button 
          onClick={() => navigate("section")} 
          className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
        >
          + 구역 추가
        </button>
      </div>

      <StadiumInfoGrid stadium={displayStadium} />
      <StadiumSectionList sections={sections} />
    </div>
  );
};

export default StadiumDetailPage;
