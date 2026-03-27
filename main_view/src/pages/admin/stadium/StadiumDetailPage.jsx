// src/pages/admin/stadium/StadiumDetailPage.jsx
import React, { useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStadiumDetail } from '../../../hooks/admin/useStadiumDetail';
import { useStadiumStore } from '../../../store/stadium';
import { stadiumActions } from '../../../store/stadium/actions';
import StadiumInfoGrid from '../../../components/admins/stadium/StadiumInfoGrid';
import StadiumSectionList from '../../../components/admins/stadium/StadiumSectionList';
import StadiumDropdown from '../../../components/admins/stadium/StadiumDropdown';
import StadiumAdminHeader from '../../../components/admins/stadium/StadiumAdminHeader';
import { getActiveSeatsFromStorage } from '../../../utils/seatUtil';

const StadiumDetailPage = () => {
  const { stadiumId } = useParams();
  const navigate = useNavigate();
  const { stadium, sections, loading } = useStadiumDetail(stadiumId);
  const { stadiums } = useStadiumStore();

  useEffect(() => {
    if (!stadiums || stadiums.length === 0) {
      stadiumActions.fetchMyTeamStadiums();
    }
  }, []);

  useEffect(() => {
    if (!stadiumId && stadiums && stadiums.length > 0) {
      const topStadium = [...stadiums].sort((a, b) => a.priority - b.priority)[0];
      navigate(`/admin/stadiums/${topStadium.id}`, { replace: true });
    }
  }, [stadiumId, stadiums, navigate]);

  const totalCalculatedSeats = useMemo(() => {
    return sections.reduce((total, section) => {
      return total + getActiveSeatsFromStorage(section.id, section.seats || 0);
    }, 0);
  }, [sections]);

  const displayStadium = useMemo(() => {
    if (!stadium) return null;
    return { ...stadium, totalSeats: totalCalculatedSeats };
  }, [stadium, totalCalculatedSeats]);

  if (loading && !stadium) return <div className="p-8 text-center text-gray-400">로딩 중...</div>;
  if (!stadium) return <div className="p-8 text-center text-red-400">등록된 홈구장 정보가 없습니다.</div>;

  const handleAddSection = () => {
    const currentId = stadiumId || (stadiums && stadiums.length > 0 ? stadiums[0].id : null);
    if (!currentId) {
      alert("구장 정보를 불러오는 중입니다. 잠시만 기다려주세요.");
      return;
    }
    navigate(`/admin/stadiums/${currentId}/section/add`);
  };

  return (
    <div className="p-8 min-h-screen text-white">
      <StadiumAdminHeader 
        title={<>구장 <span className="text-primary">관리</span></>}
        subtitle="구장의 상세 정보와 구역별 설정을 관리합니다."
        actions={[
          { label: "+ 구역 추가", onClick: handleAddSection, variant: 'primary' }
        ]}
      />
      
      <StadiumDropdown 
        currentStadium={stadium} 
        stadiums={stadiums} 
        stadiumId={stadiumId} 
      />

      <div className="mt-10">
        <StadiumInfoGrid stadium={displayStadium} />
        <StadiumSectionList sections={sections} />
      </div>
    </div>
  );
};

export default StadiumDetailPage;