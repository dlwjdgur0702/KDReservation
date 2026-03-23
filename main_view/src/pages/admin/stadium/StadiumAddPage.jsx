import React, { useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useForm } from "react-hook-form";
import BaseForm from "@/components/common/BaseForm";
import MediumHeader from "@/components/header/MediumHeader";

const StadiumAddPage = () => {
  const navigate = useNavigate();

  // 1. react-hook-form 설정 (isHome 상태를 실시간으로 감시)
  const methods = useForm({
    defaultValues: { 
      name: '', 
      address: '', 
      isHome: false, 
      totalSeats: '' 
    }
  });

  const { watch } = methods;
  const isHomeChecked = watch("isHome"); // 👈 체크박스 상태를 리드함

  // 2. 구장 등록 실행 함수
  const handleSubmit = async (data) => {
    try {
      // 백엔드 전송 데이터 가공: 홈구장이면 좌석 수를 0으로 강제
      const requestData = {
        ...data,
        totalSeats: isHomeChecked ? 0 : Number(data.totalSeats)
      };

      const response = await axios.post('http://localhost:8080/api/stadiums', requestData);

      if (response.status === 200 || response.status === 201) {
        alert('구장이 성공적으로 등록되었습니다!');
        navigate(`/admin/stadiums/${response.data}`); 
      }
    } catch (error) {
      console.error('구장 등록 오류:', error);
      alert('등록 실패! 서버 상태를 확인해 주세요.');
    }
  };

  // 3. 필드 구성 (스티치 디자인 반영 + 조건부 노출)
 const fields = useMemo(() => {
  return [
    { 
      name: "name", 
      label: "경기장 이름", 
      required: true, 
      placeholder: "예: 인천 SSG 랜더스 필드" 
    },
    { 
      name: "address", 
      label: "주소", 
      required: true, 
      placeholder: "구장의 정확한 주소를 입력하세요" 
    },
    { 
      name: "isHome", 
      label: "우리 팀 홈구장으로 등록", 
      type: "checkbox", 
      description: "홈구장으로 등록하면 좌석 배치도 설정이 가능해집니다." 
    },
    {
      name: "totalSeats",
      label: "좌석 수",
      type: "number",
      required: !isHomeChecked, // 👈 홈구장이면 required 해제
      placeholder: "좌석 수를 입력하세요",
      disabled: isHomeChecked   // 👈 핵심!
    }
  ];
}, [isHomeChecked]);

  return (
    <div className="p-8 bg-[#0b0f19] min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* 상단 헤더 */}
        <div className="mb-10">
          <MediumHeader
            title="새 구장 추가"
            summary="새로운 경기장 정보를 시스템에 등록합니다."
          />
        </div>

        {/* 폼 영역: 스티치 스타일의 카드 레이아웃 */}
        <div className="bg-[#111827] p-8 rounded-[2rem] shadow-xl border border-slate-800">
          <BaseForm
            fields={fields}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/admin/stadiums')}
            externalMethods={methods} // 👈 외부 methods 전달이 가장 중요!
            submitText="구장 생성"
            cancelText="취소"
          />
        </div>
      </div>
    </div>
  );
};

export default StadiumAddPage;