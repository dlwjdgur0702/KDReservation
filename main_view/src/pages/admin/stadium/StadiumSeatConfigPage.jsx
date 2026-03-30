// src/pages/admin/stadium/StadiumSeatConfigPage.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import { useSeatAdmin } from '../../../hooks/admin/useSeatAdmin';
import SeatHeader from '../../../components/admins/stadium/seatConfig/SeatHeader';
import SeatControlPanel from '../../../components/admins/stadium/seatConfig/SeatControlPanel';
import SeatGrid from '../../../components/admins/stadium/seatConfig/SeatGrid';

const SeatAdminView = () => {
  const { sectionId } = useParams();
  const { fileInputRef, handleSeatClick, handleImageUpload } = useSeatAdmin(sectionId);

  return (
    <div className="min-h-screen text-slate-200 p-6 lg:p-10 relative">
      <div className="max-w-[1600px] mx-auto h-full">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImageUpload} 
          className="hidden" 
          accept="image/*" 
        />

        <SeatHeader id={sectionId} />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
          <SeatControlPanel />
          <SeatGrid id={sectionId} onSeatClick={handleSeatClick} />
        </div>
      </div>

    </div>
  );
};

export default SeatAdminView;
