// src/components/admins/stadium/StadiumInfoGrid.jsx
import React from 'react';

const StadiumInfoGrid = ({ stadium }) => {
  if (!stadium) return null;

  // 날짜 포맷팅 (YYYY.MM.DD)
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).replace(/\. /g, '.').replace(/\.$/, '');
  };

  const infoList = [
    { label: "구장 이름", value: stadium.name },
    { label: "주소", value: stadium.address },
    { label: "수용 인원", value: `${Number(stadium.totalSeats || 0).toLocaleString()}명` },
    { label: "구장 우선순위", value: stadium.priority ? `제 ${stadium.priority}구장` : "-" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
      {infoList.map((info, idx) => (
        <div key={idx} className="relative group overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl transition-all hover:bg-white/10">
          <div className="flex flex-col items-center text-center relative z-10">
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <div className="w-4 h-4 bg-primary rounded-full shadow-[0_0_15px_rgba(34,197,94,0.6)]" />
            </div>
            <span className="text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">{info.label}</span>
            <span className="text-lg font-bold text-white tracking-tight">{info.value}</span>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
        </div>
      ))}
    </div>
  );
};

export default StadiumInfoGrid;
