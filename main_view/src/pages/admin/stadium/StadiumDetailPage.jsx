import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import MediumHeader from "@/components/header/MediumHeader";
import InfoCard from "@/components/common/InfoCard"; // 👈 분리한 컴포넌트 임포트

const StadiumDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stadium, setStadium] = useState(null);

  useEffect(() => {
    const fetchStadium = async () => {
      try {
        // 백엔드 엔드포인트는 실제 API 설계에 맞춰 확인해봐!
        const response = await axios.get(`http://localhost:8080/api/stadiums/${id}`);
        setStadium(response.data);
      } catch (error) {
        console.error("구장 정보 로드 실패", error);
      }
    };
    fetchStadium();
  }, [id]);

  if (!stadium) return <div className="p-10 text-center font-bold text-gray-500">정보를 불러오는 중...</div>;

  return (
    <div className="p-8 bg-[#F3F4F6] min-h-screen">
      {/* 설계안 스타일 타이틀 */}
      <div className="bg-white p-2 mb-8 inline-block border-2 border-[#548D54]">
        <h1 className="text-xl font-bold text-gray-700 px-4">관리자 구장 관리 - 구장 상세 정보</h1>
      </div>

      <div className="bg-[#E5E7EB] p-10 rounded-[3rem] shadow-inner relative max-w-6xl mx-auto border-4 border-white">
        <button 
          onClick={() => navigate(`/admin/stadiums/${id}/seats`)} 
          className="absolute -top-5 right-12 bg-[#548D54] text-white px-10 py-3 rounded-2xl font-bold hover:bg-[#437043] transition shadow-xl z-10"
        >
          구역 추가
        </button>

        <div className="grid grid-cols-4 gap-6 mb-12">
          <InfoCard title="구장이름" value={stadium.name} />
          <InfoCard title="주소" value={stadium.address} />
          <InfoCard title="수용 인원" value={`${stadium.totalSeats?.toLocaleString() || 0} 명`} />
          <InfoCard title="설립 연도" value="2000.03.01" /> 
        </div>

        {/* 💡 구역 리스트 출력: 데이터가 배열로 온다고 가정하고 .map() 사용 */}
        <div className="space-y-6">
          {stadium.sections?.map((section) => (
            <div key={section.id} className="bg-[#D1E2D1] p-12 rounded-[2.5rem] flex items-center gap-16 relative border border-[#B8CBB8] shadow-sm">
              <div className="w-56 h-56 bg-[#BDC3C7] rounded-2xl flex items-center justify-center text-gray-500 font-extrabold text-2xl shadow-inner">
                사진
              </div>
              
              <div className="flex-1 grid grid-cols-2 gap-y-8 gap-x-16">
                <DataField label="구역" value={section.name} />
                <DataField label="좌석 수" value={section.seatCount} />
                <DataField label="가격" value={section.price?.toLocaleString()} />
                <DataField label="상태" value="정상" color="text-green-600" />
              </div>

              <button className="absolute bottom-10 right-12 bg-white px-8 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition font-bold text-gray-600 shadow-sm">
                수정
              </button>
            </div>
          ))}
          
          {/* 구역 데이터가 없을 때의 처리 */}
          {(!stadium.sections || stadium.sections.length === 0) && (
            <div className="text-center py-20 text-gray-400 font-bold bg-[#D1E2D1] rounded-[2.5rem]">
              등록된 구역 정보가 없습니다. 구역을 추가해 주세요.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// DataField는 이 파일 안에서만 쓰이므로 내부 컴포넌트로 유지해도 무방해!
const DataField = ({ label, value, color = "text-gray-800" }) => (
  <div className="flex flex-col border-b border-[#B8CBB8] pb-2">
    <span className="text-gray-500 text-xs mb-1 font-bold">{label}</span>
    <span className={`font-black text-xl ${color}`}>{value}</span>
  </div>
);

export default StadiumDetailPage;