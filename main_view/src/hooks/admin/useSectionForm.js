// src/hooks/admin/useSectionForm.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSectionStore } from '../../store/stadium/sectionStore';

export const useSectionForm = (stadiumId, sectionId = null) => {
  const navigate = useNavigate();
  const { addSection, updateSection, currentSection, fetchSectionDetail, reset } = useSectionStore();
  
  const [formData, setFormData] = useState({
    sectionName: '',
    floor: '',
    price: '',
    status: '정상'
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
        sectionName: currentSection.name,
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
    if (sectionId) {
      await updateSection(sectionId, formData);
    } else {
      await addSection(stadiumId, formData);
    }
    navigate(-1);
  };

  return {
    formData,
    handleChange,
    handleSubmit,
    handleCancel: () => navigate(-1)
  };
};
