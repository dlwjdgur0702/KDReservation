import React from 'react';

const SectionInfoCard = ({ sectionInfo }) => {
  if (!sectionInfo) return null;

  return (
    <div className="relative group overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 rounded-[2.5rem] p-10 mb-10 shadow-2xl transition-all hover:bg-white/10">
      <div className="grid grid-cols-4 gap-6 relative z-10">
        <div className="flex flex-col gap-1.5 border-r border-white/10">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest opacity-80">Section Name</span>
          <span className="text-3xl font-black text-white tracking-tighter">{sectionInfo.name}</span>
        </div>
        <div className="flex flex-col gap-1.5 border-r border-white/10 px-6">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest opacity-80">Floor</span>
          <span className="text-3xl font-black text-white">{sectionInfo.floor}</span>
        </div>
        <div className="flex flex-col gap-1.5 border-r border-white/10 px-6">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest opacity-80">Price</span>
          <span className="text-3xl font-black text-primary">₩{sectionInfo.price.toLocaleString()}</span>
        </div>
        <div className="flex flex-col gap-1.5 px-6">
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest opacity-80">Status</span>
          <div className="flex items-center gap-2.5">
            <div className={`w-3.5 h-3.5 rounded-full ${sectionInfo.status === '정상' || sectionInfo.status === 'available' ? 'bg-primary' : 'bg-orange-500'} shadow-[0_0_15px_rgba(34,197,94,0.4)]`} />
            <span className="text-3xl font-black text-white">{sectionInfo.status}</span>
          </div>
        </div>
      </div>
      
      {/* StadiumInfoGrid 스타일의 우측 하단 광원 효과 */}
      <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors pointer-events-none" />
    </div>
  );
};

export default SectionInfoCard;