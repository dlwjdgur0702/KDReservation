// src/pages/admin/stadium/StadiumSectionModifyPage.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import { useSectionForm } from '../../../hooks/admin/useSectionForm';
import SectionForm from '../../../components/admins/stadium/sectionAdd/SectionForm';

const StadiumSectionModifyPage = () => {
  const { id, sectionId } = useParams();
  const { formData, handleChange, handleSubmit, handleCancel } = useSectionForm(id, sectionId || id);

  return (
    <div className="p-12 min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#94c08d]/5 rounded-full blur-[120px] -z-10" />

      <div className="w-full max-w-3xl flex flex-col">
        <div className="flex flex-col mb-10">
          <button
            onClick={handleCancel}
            className="flex items-center text-gray-500 hover:text-[#94c08d] transition-colors mb-4 group w-fit"
          >
            <span className="mr-2 group-hover:-translate-x-1 transition-transform text-lg">←</span>
            <span className="text-sm">돌아가기</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-[#94c08d] rounded-full shadow-[0_0_15px_rgba(148,192,141,0.3)]" />
            <h2 className="text-3xl font-bold tracking-tight text-white">
              구역 <span className="text-[#94c08d]">정보 수정</span>
            </h2>
          </div>
        </div>

        <SectionForm 
          formData={formData} 
          onChange={handleChange} 
          onSubmit={handleSubmit} 
          onCancel={handleCancel}
          submitLabel="변경 사항 저장하기"
        />

        <p className="mt-10 text-center text-[10px] text-gray-600 tracking-[0.3em] uppercase opacity-40">
          HIT3 Stadium Management System
        </p>
      </div>
    </div>
  );
};

export default StadiumSectionModifyPage;
