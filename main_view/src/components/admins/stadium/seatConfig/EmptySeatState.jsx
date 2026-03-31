// src/components/admins/stadium/EmptySeatState.jsx
import React from 'react';

const EmptySeatState = ({ message = "등록된 좌석 정보가 없습니다." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
      <p className="text-gray-500 font-medium">{message}</p>
    </div>
  );
};

export default EmptySeatState;
