// src/hooks/admin/useSeatAdmin.js
// import { useRef, useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom'; // useParams import
// import axios from 'axios';
// import { useSeatManagerStore, seatManagerActions } from '@/store';

// export const useSeatAdmin = () => {
//   const navigate = useNavigate();
//   const { sectionId } = useParams(); // URL 파라미터에서 id(sectionId) 가져오기
//   const fileInputRef = useRef(null);
  
//   const { 
//     rows, 
//     adminMode, 
//     selectedSeat, 
//     setSelectedSeat, 
//     toggleSeatActive, 
//     updateViewImage,
//     loading,
//     error,
//     reset 
//   } = useSeatManagerStore();

//   // seat selectors
  

//   // 컴포넌트 마운트 시 좌석 데이터 불러오기 및 언마운트 시 초기화
//   useEffect(() => {
//     if (sectionId) {
//       seatManagerActions.fetchSeatsForSection(sectionId)
//       // fetchSeatsForSection(sectionId);
//     }
//     return () => reset();
//   }, [sectionId, reset]);

//   const handleSeatClick = (rowName, index) => {
//     const targetSeat = rows[rowName]?.[index];
//     if (!targetSeat) return;

//     if (adminMode === 'layout') {
//       toggleSeatActive(rowName, index);
//     } else if (targetSeat.active) {
//       setSelectedSeat({ rowName, index });
//       fileInputRef.current?.click();
//     }
//   };

//   const handleImageUpload = (e) => {
//     const file = e.target.files[0];
//     if (file && selectedSeat) {
//       const imageUrl = URL.createObjectURL(file); 
//       updateViewImage(selectedSeat.rowName, selectedSeat.index, imageUrl);
//     }
//     e.target.value = ''; 
//   };

//   const handleSaveLayout = async (sectionId) => {
//   try {
//     const requestData = {
//       // 💡 'seats'를 'rows'로 변경합니다!
//       rows: rows 
//     };

//     console.log(">>> 서버로 보내는 데이터 (수정됨):", requestData);

//     const response = await axios.post(`/api/seatsections/${sectionId}/seats`, requestData);
    
//     if (response.status === 200) {
//       alert("좌석 설정이 성공적으로 저장되었습니다.");
//       return true;
//     }
//   } catch (error) {
//     console.error("서버 저장 에러:", error);
//     return false;
//   }
// };

//   return {
//     loading,
//     error,
//     fileInputRef,
//     handleSeatClick,
//     handleImageUpload,
//     handleSaveLayout
//   };
// };
