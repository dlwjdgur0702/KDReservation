import React, { useState } from 'react';

// 1. props에 onDelete를 추가합니다.
const SeatRowConfig = ({ rowName, count, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempCount, setTempCount] = useState(count);

  const handleBlur = () => {
    setIsEditing(false);
    onUpdate(rowName, tempCount);
  };

  return (
    /* 2. group 클래스를 추가하여 마우스를 올렸을 때만 삭제 버튼이 보이게 합니다. */
    <div className="group flex items-center gap-4 p-2 border-b ...">
      <div className="w-8 font-bold text-green-700">{rowName}</div>
      
      <div className="flex-1 flex items-center gap-2">
        {isEditing ? (
          <input
            type="number"
            className="w-16 px-2 py-1 border rounded focus:ring-2 focus:ring-green-500 outline-none bg-dark-bg"
            defaultValue={count.length} 
            onBlur={(e) => {
              setIsEditing(false);
              onUpdate(rowName, parseInt(e.target.value) || 0);
            }}
            autoFocus
          />
        ) : (
          <div 
            className="..."
            onClick={() => setIsEditing(true)}
          >
            {/* 🚨 핵심 수정: count는 이제 객체 배열이므로 .length를 붙여야 숫자가 나옵니다! */}
            {count.length} 
          </div>
        )}
        <span className="text-gray-400 text-sm">좌석</span>
      </div>

      {/* 3. 삭제 버튼을 추가합니다. */}
      <button
        onClick={() => onDelete(rowName)}
        className="hidden group-hover:block px-2 py-1 text-red-500 hover:text-red-700 text-sm font-semibold transition-colors"
      >
        삭제
      </button>
    </div>
  );
};

export default SeatRowConfig;