import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // 🚨 이 줄을 꼭 추가해야 합니다!
import SeatRowConfig from '../../../components/stadium/SeatGridConfig';



const SeatAdminView = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [rows, setRows] = useState({
    "A": Array.from({ length: 15 }, (_, i) => ({ id: i, active: true })),
    "B": Array.from({ length: 13 }, (_, i) => ({ id: i, active: true })),
    "C": Array.from({ length: 10 }, (_, i) => ({ id: i, active: true }))
  });

  const currentMax = Math.max(...Object.values(rows).map(seats => seats.length));

  // 🖱️ 좌석 클릭 토글
  const toggleSeat = (rowName, index) => {
    setRows(prev => {
      const newRow = [...prev[rowName]];
      newRow[index] = { ...newRow[index], active: !newRow[index].active };
      return { ...prev, [rowName]: newRow };
    });
  };

  const updateRowCount = (rowName, newCount) => {
    setRows(prev => ({
      ...prev,
      [rowName]: Array.from({ length: newCount }, (_, i) => ({ id: i, active: true }))
    }));
  };

  const addRow = () => {
    const rowNames = Object.keys(rows);
    const lastRowName = rowNames[rowNames.length - 1];
    const nextRowName = String.fromCharCode(lastRowName.charCodeAt(0) + 1);
    setRows(prev => ({
      ...prev,
      [nextRowName]: Array.from({ length: 10 }, (_, i) => ({ id: i, active: true }))
    }));
  };

  const deleteRow = (rowName) => {
    if (Object.keys(rows).length <= 1) {
      alert("최소 한 개의 행은 있어야 합니다.");
      return;
    }
    const newRows = { ...rows };
    delete newRows[rowName];
    setRows(newRows);
  };

  const handleSave = () => {
    const payload = { stadiumId: id, seats: rows };
    console.log("서버 전송 데이터:", payload);
    alert(`${id}번 구장 설정이 저장되었습니다.`);
    navigate('/admin/stadiums'); 
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* 💾 상단 헤더 & 저장 버튼 */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm mb-6">
        <h2 className="text-xl font-bold text-gray-800">{id}번 구장 좌석 설정</h2>
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition shadow-md"
        >
          설정 저장하기
        </button>
      </div>

      <div className="flex flex-row gap-8">
        {/* 왼쪽: 행 설정 리스트 */}
        <div className="w-1/3 bg-white p-6 rounded-lg shadow-md border">
          <h3 className="text-lg font-bold mb-4 text-gray-800">좌석 행 설정</h3>
          <div className="flex flex-col gap-2">
            {Object.entries(rows).map(([name, count]) => (
              <SeatRowConfig
                key={name}
                rowName={name}
                count={count}
                onUpdate={updateRowCount}
                onDelete={deleteRow}
              />
            ))}
          </div>
          <button
            onClick={addRow}
            className="mt-4 w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition font-bold"
          >
            + 행 추가
          </button>
        </div>

        {/* 오른쪽: 실시간 좌석 미리보기 */}
        <div className="w-2/3 bg-white p-6 rounded-lg shadow-md border overflow-auto">
          <div
            className="grid gap-2"
            style={{
              gridTemplateColumns: `30px repeat(${currentMax}, 30px)`,
              width: 'max-content',
              justifyContent: 'start',
            }}
          >
            {Object.entries(rows).map(([rowName, seats]) => (
              <React.Fragment key={rowName}>
                <div className="flex items-center justify-center font-bold text-gray-400">
                  {rowName}
                </div>
                {seats.map((seat, i) => (
                  <div
                    key={i}
                    onClick={() => toggleSeat(rowName, i)}
                    className={`w-[30px] h-[30px] rounded-md cursor-pointer transition-all ${
                      seat.active ? 'bg-blue-500 hover:bg-blue-600 shadow-sm' : 'bg-gray-200 hover:bg-gray-300 opacity-40'
                    }`}
                    title={`${rowName}열 ${i + 1}번`}
                  />
                ))}
                {Array.from({ length: currentMax - seats.length }).map((_, i) => (
                  <div key={`empty-${i}`} className="w-[30px] h-[30px]" />
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatAdminView;