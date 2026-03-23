import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const StadiumDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stadium, setStadium] = useState(null);

  useEffect(() => {

    const stadiumId = id || "1";
    
    const fetchStadium = async () => {
      try {
        // 백엔드에서 특정 구장 정보 가져오기
        const response = await axios.get(`http://localhost:8080/api/stadiums/${id}`);
        setStadium(response.data);
      } catch (error) {
        console.error("구장 정보 로드 실패", error);
        // 에러 발생 시 목록으로 튕기게 하거나 알림을 줄 수 있어
      }
    };
    fetchStadium();
  }, [id]);

  if (!stadium) return <div className="p-10 text-center font-bold text-gray-500">정보를 불러오는 중...</div>;

  return (
    <div className="p-8 bg-[#F3F4F6] min-h-screen">
      {/* 타이틀 바: 설계안의 초록색 테두리 스타일 적용 */}
      <div className="bg-white p-2 mb-8 inline-block border-2 border-[#548D54]">
        <h1 className="text-xl font-bold text-gray-700 px-4">관리자 구장 관리 - 구장 상세 정보</h1>
      </div>

      <div className="bg-[#E5E7EB] p-10 rounded-[3rem] shadow-inner relative max-w-6xl mx-auto border-4 border-white">
        
        {/* 구역 추가 버튼: 클릭 시 좌석 설정 페이지로 이동 */}
        <button 
          onClick={() => navigate(`/admin/stadiums/${id}/seats`)} 
          className="absolute -top-5 right-12 bg-[#548D54] text-white px-10 py-3 rounded-2xl font-bold hover:bg-[#437043] transition shadow-xl z-10"
        >
          구역 추가
        </button>

        {/* 상단 4개 정보 카드 구역 */}
        <div className="grid grid-cols-4 gap-6 mb-12">
          <InfoCard title="구장이름" value={stadium.name} />
          <InfoCard title="주소" value={stadium.address} />
          <InfoCard title="수용 인원" value={`${stadium.totalSeats || 0} 명`} />
          <InfoCard title="설립 연도" value="2000.03.01" /> 
        </div>

        {/* 하단 구역 리스트: 설계안의 구역 상세 박스 */}
        <div className="bg-[#D1E2D1] p-12 rounded-[2.5rem] flex items-center gap-16 relative border border-[#B8CBB8] shadow-sm">
          {/* 사진 영역 */}
          <div className="w-56 h-56 bg-[#BDC3C7] rounded-2xl flex items-center justify-center text-gray-500 font-extrabold text-2xl shadow-inner">
            사진
          </div>
          
          {/* 데이터 영역 */}
          <div className="flex-1 grid grid-cols-2 gap-y-8 gap-x-16">
            <DataField label="구역" value="내야 B4" />
            <DataField label="좌석 수" value="52" />
            <DataField label="가격" value="72000" />
            <DataField label="상태" value="정상" color="text-green-600" />
          </div>

          {/* 수정 버튼 */}
          <button className="absolute bottom-10 right-12 bg-white px-8 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition font-bold text-gray-600 shadow-sm">
            수정
          </button>
        </div>
      </div>
    </div>
  );
};

// 내부 컴포넌트: 상단 요약 카드
const InfoCard = ({ title, value }) => (
  <div className="bg-[#D1E2D1] p-8 rounded-[2rem] flex flex-col items-center border border-[#B8CBB8] shadow-sm transition-transform hover:scale-105">
    <div className="w-6 h-6 bg-[#7CB37C] rounded-full mb-4 shadow-inner"></div>
    <span className="text-xs text-gray-600 mb-2 font-bold uppercase tracking-wider">{title}</span>
    <span className="font-extrabold text-gray-800 text-base">{value}</span>
  </div>
);

// 내부 컴포넌트: 상세 데이터 필드
const DataField = ({ label, value, color = "text-gray-800" }) => (
  <div className="flex flex-col border-b border-[#B8CBB8] pb-2">
    <span className="text-gray-500 text-xs mb-1 font-bold">{label}</span>
    <span className={`font-black text-xl ${color}`}>{value}</span>
  </div>
);

export default StadiumDetailPage;