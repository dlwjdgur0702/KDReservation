// src/components/admins/stadium/SectionInfoCard.jsx
import React from 'react';

const SectionInfoCard = ({ sectionInfo }) => {
  if (!sectionInfo) return null;

  return (
    <div className="bg-white/2 border border-white/5 rounded-[2.5rem] p-10 mb-10 shadow-xl backdrop-blur-sm">
      <div className="grid grid-cols-4 gap-6">
        <div className="flex flex-col gap-1.5 border-r border-white/5">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Section Name</span>
          <span className="text-3xl font-black text-white tracking-tighter">{sectionInfo.name}</span>
        </div>
        <div className="flex flex-col gap-1.5 border-r border-white/5 px-6">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Floor</span>
          <span className="text-3xl font-black text-white">{sectionInfo.floor}</span>
        </div>
        <div className="flex flex-col gap-1.5 border-r border-white/5 px-6">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Price</span>
          <span className="text-3xl font-black text-primary">₩{sectionInfo.price.toLocaleString()}</span>
        </div>
        <div className="flex flex-col gap-1.5 px-6">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Status</span>
          <div className="flex items-center gap-2.5">
            <div className={`w-3 h-3 rounded-full ${sectionInfo.status === '정상' ? 'bg-primary' : 'bg-orange-500'} shadow-[0_0_10px_rgba(0,255,148,0.3)]`} />
            <span className="text-3xl font-black text-white">{sectionInfo.status}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SectionInfoCard;
