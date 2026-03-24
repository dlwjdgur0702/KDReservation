import React, { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';

const SeatRowSetting = ({ rowName, count, onUpdate, onDelete }) => {
  return (
    <div className="flex items-center justify-between gap-2 p-2.5 bg-slate-800/50 rounded-xl border border-slate-700/50">
      <div className="flex items-center gap-3 flex-1">
        <span className="text-[#82b44a] font-bold w-4 text-sm">{rowName}</span>
        <div className="relative flex items-center">
          <input
            type="number"
            value={count}
            onChange={(e) => onUpdate(rowName, parseInt(e.target.value) || 0)}
            className="bg-slate-950/50 border border-slate-700 rounded-lg pl-3 pr-8 py-1 text-xs text-white w-20 focus:outline-none focus:border-[#82b44a] appearance-none"
          />
          <span className="absolute right-2 text-slate-500 text-[10px]">좌석</span>
        </div>
      </div>
      <button 
        onClick={() => onDelete(rowName)} 
        className="text-red-400/50 hover:text-red-400 text-[10px] font-medium transition-colors px-1"
      >
        삭제
      </button>
    </div>
  );
};

const SeatAdminView = () => {
  const { id } = useParams();
  const fileInputRef = useRef(null);
  
  const [adminMode, setAdminMode] = useState('layout');
  const [selectedSeat, setSelectedSeat] = useState(null);
  
  const [rows, setRows] = useState({
    "A": Array.from({ length: 15 }, (_, i) => ({ id: i, active: true, viewImage: null })),
    "B": Array.from({ length: 13 }, (_, i) => ({ id: i, active: true, viewImage: null })),
    "C": Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null })),
    "D": Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null }))
  });

  const currentMax = Math.max(...Object.values(rows).map(seats => seats.length), 1);

  const handleSeatClick = (rowName, index) => {
    const targetSeat = rows[rowName][index];
    if (adminMode === 'layout') {
      setRows(prev => {
        const newRow = [...prev[rowName]];
        newRow[index] = { ...newRow[index], active: !newRow[index].active };
        return { ...prev, [rowName]: newRow };
      });
    } else if (targetSeat.active) {
      setSelectedSeat({ rowName, index });
      fileInputRef.current?.click();
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && selectedSeat) {
      const imageUrl = URL.createObjectURL(file); 
      setRows(prev => {
        const newRow = [...prev[selectedSeat.rowName]];
        newRow[selectedSeat.index] = { ...newRow[selectedSeat.index], viewImage: imageUrl };
        return { ...prev, [selectedSeat.rowName]: newRow };
      });
    }
    e.target.value = ''; 
  };

  const updateRowCount = (rowName, newCount) => {
    setRows(prev => {
      const currentSeats = prev[rowName];
      let newSeats = newCount > currentSeats.length 
        ? [...currentSeats, ...Array.from({ length: newCount - currentSeats.length }, (_, i) => ({ id: currentSeats.length + i, active: true, viewImage: null }))]
        : currentSeats.slice(0, newCount);
      return { ...prev, [rowName]: newSeats };
    });
  };

  const addRow = () => {
    const rowNames = Object.keys(rows);
    const nextRowName = String.fromCharCode((rowNames[rowNames.length - 1] || '@').charCodeAt(0) + 1);
    setRows(prev => ({ ...prev, [nextRowName]: Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null })) }));
  };

  const deleteRow = (rowName) => {
    const { [rowName]: _, ...rest } = rows;
    setRows(rest);
  };

  return (
    <div className="min-h-screen text-slate-200 p-6 lg:p-10 relative">
      <div className="max-w-[1600px] mx-auto h-full">
        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

        {/* [요청사항 1 & 2] 상단 헤더 영역 분리 */}
        <div className="flex justify-between items-start mb-12">
          {/* 빨간색 테두리 영역: 제목 및 설명 */}
          <div className="pt-2">
            <h2 className="text-3xl font-bold tracking-tight text-white">{id}번 구장 좌석 설정</h2>
            <p className="text-slate-400 text-sm mt-2 font-medium">좌석 활성화 여부와 시야 사진을 관리하세요.</p>
          </div>

          {/* 파란색 테두리 영역: 모드 전환 버튼 */}
          <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-slate-700/50 shadow-2xl">
            <button 
              onClick={() => setAdminMode('layout')} 
              className={`px-8 py-2.5 rounded-lg text-sm font-bold transition-all ${adminMode === 'layout' ? 'bg-[#82b44a] text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
            >
              좌석 모드
            </button>
            <button 
              onClick={() => setAdminMode('view')} 
              className={`px-8 py-2.5 rounded-lg text-sm font-bold transition-all ${adminMode === 'view' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
            >
              시야 모드
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
          {/* [요청사항 3] 좌측 하얀색 테두리 영역: 좌석 행 설정 */}
          <div className="xl:col-span-3">
            <div className="bg-slate-800/40 backdrop-blur-md p-6 rounded-2xl border border-slate-700/50 shadow-xl min-h-[400px]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-white text-base">좌석 행 설정</h3>
                <span className="text-[10px] text-[#82b44a] bg-[#82b44a]/10 px-2 py-0.5 rounded-full border border-[#82b44a]/20 font-bold">Total {Object.keys(rows).length}</span>
              </div>
              <div className="space-y-3 mb-6">
                {Object.entries(rows).map(([name, seats]) => (
                  <SeatRowSetting key={name} rowName={name} count={seats.length} onUpdate={updateRowCount} onDelete={deleteRow} />
                ))}
              </div>
              <button onClick={addRow} className="w-full py-3 bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/50 rounded-xl text-sm font-bold text-slate-300 transition-all transition-colors">+ 행 추가하기</button>
            </div>
          </div>

          {/* [요청사항 4] 연두색 테두리 영역: 좌석 배치 미리보기 (중앙 크게) */}
          <div className="xl:col-span-9">
            <div className="bg-slate-800/40 backdrop-blur-md p-10 rounded-3xl border border-slate-700/50 shadow-2xl min-h-[600px] flex flex-col">
              <div className="mb-10 border-b border-slate-700/50 pb-6">
                <h3 className="text-xl font-bold text-white mb-2">
                  {adminMode === 'layout' ? '좌석 배치 미리보기' : '시야 사진 설정 모드'}
                </h3>
                <p className="text-sm text-slate-400 font-medium italic">
                  {adminMode === 'layout' ? '* 좌석을 클릭하여 활성화/비활성화 여부를 설정하세요.' : '* 활성화된 좌석(파란색)을 클릭하여 시야 사진을 등록하세요.'}
                </p>
              </div>

              {/* 중앙 배치 영역 */}
              <div className="flex-1 flex items-center justify-center overflow-auto py-4 custom-scrollbar">
                <div className="grid gap-4 p-4" style={{ gridTemplateColumns: `60px repeat(${currentMax}, 42px)`, width: 'max-content' }}>
                  {Object.entries(rows).map(([rowName, seats]) => (
                    <React.Fragment key={rowName}>
                      {/* 행 이름 */}
                      <div className="flex items-center justify-center font-black text-[#82b44a] text-base bg-[#82b44a]/10 rounded-xl border border-[#82b44a]/20 h-10 shadow-sm">{rowName}</div>
                      
                      {/* 좌석들 */}
                      {seats.map((seat, i) => {
                        let seatClasses = "w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold border transition-all duration-300 relative ";
                        if (adminMode === 'layout') {
                          seatClasses += seat.active ? 'bg-[#82b44a] text-white border-[#82b44a]/50 shadow-[0_0_15px_rgba(130,180,74,0.3)] cursor-pointer hover:scale-110' : 'bg-slate-900/60 text-slate-700 border-slate-800 opacity-40 cursor-pointer hover:opacity-80';
                        } else {
                          seatClasses += seat.active ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.4)] cursor-pointer hover:scale-110 z-10' : 'bg-slate-900/60 text-slate-700 border-slate-800 opacity-40 cursor-not-allowed';
                        }
                        return (
                          <div key={i} onClick={() => handleSeatClick(rowName, i)} className={seatClasses}>
                            {i + 1}
                            {adminMode === 'view' && seat.viewImage && (
                              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-white rounded-full flex items-center justify-center text-[10px] text-blue-600 shadow-lg animate-bounce z-20">📸</span>
                            )}
                          </div>
                        );
                      })}
                      {/* 빈 공간 채우기 */}
                      {Array.from({ length: currentMax - seats.length }).map((_, i) => <div key={`empty-${i}`} className="w-10 h-10" />)}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* 저장 버튼 (연두색 박스 내부 하단에 배치) */}
              <div className="flex justify-end mt-8">
                <button onClick={() => alert('설정이 저장되었습니다.')} className="group flex items-center gap-3 px-12 py-4 bg-[#82b44a] hover:bg-[#92c45a] text-white rounded-2xl font-black shadow-[0_10px_25px_rgba(130,180,74,0.4)] transition-all hover:-translate-y-1 active:scale-95">
                  <span className="text-xl">💾</span>
                  <span>설정 저장하기</span>
                  <span className="group-hover:translate-x-1 transition-transform ml-2">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatAdminView;