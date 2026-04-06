// src/hooks/admin/useSectionForm.js
// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';

// import { seatSectionActions, useSeatSectionStore } from '@/store';


// export const useSectionForm = (stadiumIdFromParams, sectionId = null) => {
//   const navigate = useNavigate();
//   const { reset } = useSeatSectionStore();
//   const currentSection = null
  
//   // URL 파라미터에 ID가 없으면 현재 스토어에 저장된 구장 ID 사용
//   const stadiumId = stadiumIdFromParams

//   const [formData, setFormData] = useState({
//     name: '',
//     floor: '',
//     properName: '',
//     price: 0,
//     priceMultiplier: '',
//     capacity: 0,
//     status: 'available',
//     color: '',
//     stadium: {
//       id: stadiumId
//     }
//   });

//   useEffect(() => {
//     if (sectionId) {
//       currentSection = seatSectionActions.fetchById(sectionId);
//     }
//     return () => reset();
//   }, [sectionId, reset]);

//   useEffect(() => {
//     if (sectionId && currentSection) {
//       setFormData({
//         name: currentSection.name,
//         floor: currentSection.floor,
//         price: currentSection.price.toString(),
//         status: currentSection.status
//       });
//     }
//   }, [sectionId, currentSection]);

//   // const handleChange = (e) => {
//     // const { name, value } = e.target;
//     // setFormData(prev => ({ ...prev, [name]: value }));
//   // };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!stadiumId) {
//       alert("구장 정보를 찾을 수 없습니다. 다시 시도해 주세요.");
//       return;
//     }
    
//     try {
//       if (sectionId) {
//         await seatSectionActions.updateSection(sectionId, formData);
//       } else {
//         await seatSectionActions.createSection(formData);
//       }
//       navigate(-1);
//     } catch (error) {
//       console.error("구역 저장 실패:", error);
//       alert("구역 저장 중 오류가 발생했습니다.");
//     }
//   };

//   return {
//     formData,
//     // handleChange,
//     handleSubmit,
//     handleCancel: () => navigate(-1)
//   };
// };
