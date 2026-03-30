// src/pages/admin/stadium/StadiumSectionAddPage.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import { useSectionForm } from '../../../hooks/admin/useSectionForm';
import SectionForm from '../../../components/admins/stadium/sectionAdd/SectionForm';

const StadiumSectionAddPage = () => {
  const { id } = useParams();
  const { formData, handleChange, handleSubmit, handleCancel } = useSectionForm(id);

  return (
    <div className="p-8 min-h-screen text-white relative">
      <div className="flex flex-col mb-10">
        <button 
          onClick={handleCancel}
          className="flex items-center text-gray-400 hover:text-primary transition-colors mb-4 group w-fit"
        >
          <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
          <span className="text-sm">목록으로</span>
        </button>
        
        <div className="flex items-center gap-3">
          <div className="w-2 h-8 bg-primary rounded-full" />
          <h2 className="text-3xl font-bold tracking-tight">
            구역 <span className="text-primary">추가</span>
          </h2>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        <SectionForm 
          formData={formData} 
          onChange={handleChange} 
          onSubmit={handleSubmit} 
          onCancel={handleCancel}
          submitLabel="추가하기"
        />
      </div>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
    </div>
  );
};

export default StadiumSectionAddPage;
