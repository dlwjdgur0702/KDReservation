// src/hooks/admin/useSectionForm.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSectionStore } from '../../store/stadium/sectionStore';
import { useStadiumStore } from '../../store/stadium';

export const useSectionForm = (stadiumIdFromParams, sectionId = null) => {
  const navigate = useNavigate();
  const { addSection, updateSection, currentSection, fetchSectionDetail, reset } = useSectionStore();
  const { currentStadium } = useStadiumStore();
  
  // URL 파라미터에 ID가 없으면 현재 스토어에 저장된 구장 ID 사용
  const stadiumId = stadiumIdFromParams || currentStadium?.id;

  const [formData, setFormData] = useState({
    name: '',
    floor: '',
    price: '',
    status: 'available' // available, construction
  });

  useEffect(() => {
    if (sectionId) {
      fetchSectionDetail(sectionId);
    }
    return () => reset();
  }, [sectionId, fetchSectionDetail, reset]);

  useEffect(() => {
    if (sectionId && currentSection) {
      setFormData({
        name: currentSection.name,
        floor: currentSection.floor,
        price: currentSection.price.toString(),
        status: currentSection.status
      });
    }
  }, [sectionId, currentSection]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stadiumId) {
      alert("구장 정보를 찾을 수 없습니다. 다시 시도해 주세요.");
      return;
    }
    
    // 백엔드가 기대하는 데이터 구조로 변환
    const submissionData = {
      ...formData,
      price: parseInt(formData.price),
      priceMultiplier: 1.0, 
      stadium: { id: parseInt(stadiumId) } 
    };

    try {
      if (sectionId) {
        await updateSection(sectionId, submissionData);
      } else {
        await addSection(submissionData);
      }
      navigate(-1);
    } catch (error) {
      console.error("구역 저장 실패:", error);
      alert("구역 저장 중 오류가 발생했습니다.");
    }
  };

  return {
    formData,
    handleChange,
    handleSubmit,
    handleCancel: () => navigate(-1)
  };
};
