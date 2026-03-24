import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

/**
 * 🖼️ 초대형 시야 사진 상세 조회 모달 ( Two-column 레이아웃 )
 */
const ViewImageModal = ({ isOpen, onClose, seatInfo }) => {
    if (!isOpen || !seatInfo) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-6 animate-in fade-in duration-300">
            {/* 흰색 테두리 영역만큼 크게 확장된 모달창 */}
            <div className="relative bg-[#0a0b10] border border-white/5 w-full max-w-[1800px] h-[90vh] rounded-[3rem] overflow-hidden shadow-2xl flex animate-in zoom-in duration-300">
                
                {/* 1. 이미지 영역 (왼쪽, 70% 너비) */}
                <div className="relative w-[70%] h-full bg-black flex items-center justify-center border-r border-white/5">
                    {seatInfo.viewImage ? (
                        <img 
                            src={seatInfo.viewImage} 
                            alt="Seat View" 
                            className="w-full h-full object-cover transition-opacity duration-300"
                        />
                    ) : (
                        <div className="text-gray-600 flex flex-col items-center gap-4">
                            <span className="text-6xl opacity-30">🖼️</span>
                            <span className="text-xl font-bold">등록된 이미지가 없습니다.</span>
                        </div>
                    )}
                    {/* 이미지 하단 그라데이션 오버레이 (선택사항, 분위기용) */}
                    <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none" />
                </div>

                {/* 2. 정보 및 컨트롤 영역 (오른쪽, 30% 너비) */}
                <div className="w-[30%] h-full flex flex-col p-12 bg-[#101218]">
                    {/* 상단: 닫기 버튼 */}
                    <div className="flex justify-end mb-16">
                        <button 
                            onClick={onClose}
                            className="w-14 h-14 bg-white/5 hover:bg-white/10 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all group active:scale-95"
                        >
                            <span className="text-3xl font-light group-hover:scale-110 transition-transform">✕</span>
                        </button>
                    </div>

                    {/* 중앙: 좌석 및 구장 정보 */}
                    <div className="flex-grow flex flex-col justify-center gap-12">
                        {/* 상세 좌석 정보 */}
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-8 bg-primary rounded-full" />
                                <span className="text-primary font-black text-lg tracking-widest uppercase">Seat View</span>
                            </div>
                            <h3 className="text-6xl font-black text-white leading-tight break-keep">
                                {seatInfo.row}열 {seatInfo.index + 1}번 좌석 시야
                            </h3>
                        </div>

                        {/* 구장 및 구역 정보 */}
                        <div className="bg-white/5 border border-white/5 rounded-3xl p-8 flex flex-col gap-6">
                            <div className="flex flex-col gap-1.5 border-b border-white/10 pb-6">
                                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Stadium</span>
                                <span className="text-2xl font-black text-white">인천 SSG 랜더스 필드</span>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Section</span>
                                <span className="text-2xl font-black text-white">내야 B4 구역</span>
                            </div>
                        </div>
                    </div>

                    {/* 하단: 추가 정보 또는 액션 버튼 (선택사항) */}
                    <div className="mt-auto pt-10 border-t border-white/5 text-center text-sm text-gray-600 tracking-widest uppercase opacity-60 break-all">
                        HIT3 - Stadium Seat Management System
                    </div>
                </div>
            </div>
        </div>
    );
};

const StadiumSectionDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // 1. 구역 정보
    const [sectionInfo] = useState({
        name: "내야 B4",
        floor: "2층",
        price: 72000,
        status: "정상"
    });

    // 2. 좌석 데이터 (viewImage가 있는 좌석은 사진이 등록된 것으로 간주)
    const [rows] = useState({
        "A": Array.from({ length: 15 }, (_, i) => ({ id: i, active: true, viewImage: i === 2 ? 'https://images.unsplash.com/photo-1513106580661-8d21fd8e9b0d?q=80&w=2070' : null })),
        "B": Array.from({ length: 13 }, (_, i) => ({ id: i, active: true, viewImage: i === 5 ? 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=2073' : null })),
        "C": Array.from({ length: 10 }, (_, i) => ({ id: i, active: true, viewImage: null }))
    });

    // 3. 모달 상태 관리
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSeat, setSelectedSeat] = useState(null);

    const hasSeats = Object.keys(rows).length > 0;
    const currentMax = hasSeats ? Math.max(...Object.values(rows).map(seats => seats.length)) : 0;

    // 좌석 클릭 핸들러
    const handleSeatClick = (rowName, index, seat) => {
        if (seat.viewImage) {
            setSelectedSeat({ row: rowName, index, viewImage: seat.viewImage });
            setIsModalOpen(true);
        }
    };

    return (
        <div className="p-8 min-h-screen text-white bg-[#0a0b10]">
            {/* ─── 상단: 버튼 영역 ─── */}
            <div className="flex justify-between items-center mb-10">
                <button
                    onClick={() => navigate(-1)}
                    className="text-gray-400 hover:text-white transition-colors flex items-center gap-2.5 group"
                >
                    <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
                    <span className="text-sm font-medium">돌아가기</span>
                </button>
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate(`/admin/stadiums/${id}/seats`)}
                        className="px-7 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-black shadow-lg shadow-primary/10 transition-all active:scale-95"
                    >
                        좌석 관리
                    </button>
                    <button
                        onClick={() => navigate(`/admin/stadiums/${id}/modify`)}
                        className="px-7 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-black border border-white/5 transition-all active:scale-95"
                    >
                        구역 수정
                    </button>
                </div>
            </div>

            {/* ─── 중앙: 구역 정보 카드 ─── */}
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

            {/* ─── 하단: 좌석 현황 그리드 ─── */}
            <div className="bg-white/2 border border-white/5 rounded-[3rem] p-12 shadow-2xl overflow-auto min-h-[450px]">
                {hasSeats ? (
                    <>
                        <div className="mb-12 flex justify-between items-end">
                            <h3 className="text-2xl font-black flex items-center gap-3 tracking-tighter">
                                <div className="w-1.5 h-8 bg-primary rounded-full shadow-[0_0_10px_rgba(0,255,148,0.2)]" />
                                실시간 좌석 현황
                            </h3>
                            <div className="flex gap-5 text-xs text-gray-400 font-medium">
                                <div className="flex items-center gap-2">
                                    <div className="w-3.5 h-3.5 bg-blue-600 rounded-sm shadow-[0_0_10px_rgba(59,130,246,0.3)]" /> 사진 있음 (클릭)
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3.5 h-3.5 bg-primary/20 border border-primary/40 rounded-sm" /> 일반 좌석
                                </div>
                            </div>
                        </div>

                        <div className="mb-14 w-full flex flex-col items-center">
                            <div className="w-3/4 py-2.5 bg-gradient-to-b from-primary/15 to-transparent border-t border-x border-primary/25 rounded-t-full text-center text-primary/50 text-[10px] tracking-[1.2em] font-black uppercase">
                                FIELD / STAGE
                            </div>
                            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                        </div>

                        <div
                            className="grid gap-5 mx-auto"
                            style={{
                                gridTemplateColumns: `50px repeat(${currentMax}, 38px)`,
                                width: 'max-content'
                            }}
                        >
                            {Object.entries(rows).map(([rowName, seats]) => (
                                <React.Fragment key={rowName}>
                                    <div className="flex items-center justify-center font-black text-gray-600 text-xl">
                                        {rowName}
                                    </div>
                                    {seats.map((seat, i) => {
                                        const isPhotoAvailable = seat.viewImage;
                                        return (
                                            <div
                                                key={i}
                                                onClick={() => handleSeatClick(rowName, i, seat)}
                                                className={`w-[38px] h-[38px] rounded-lg border flex items-center justify-center text-[11px] font-black transition-all duration-300 relative ${
                                                    !seat.active 
                                                        ? 'bg-white/2 border-white/5 text-gray-700 opacity-20 pointer-events-none' 
                                                        : isPhotoAvailable
                                                            ? 'bg-blue-600 border-blue-400 text-white cursor-pointer hover:scale-115 hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] shadow-xl active:scale-95'
                                                            : 'bg-primary/10 border-primary/30 text-primary/70 opacity-60 pointer-events-none'
                                                }`}
                                                title={isPhotoAvailable ? `${rowName}열 ${i + 1}번 좌석 시야 보기` : ''}
                                            >
                                                {i + 1}
                                                {isPhotoAvailable && (
                                                    <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full animate-pulse shadow-md" />
                                                )}
                                            </div>
                                        );
                                    })}
                                    {Array.from({ length: currentMax - seats.length }).map((_, i) => (
                                        <div key={`empty-${i}`} className="w-[38px] h-[38px]" />
                                    ))}
                                </React.Fragment>
                            ))}
                        </div>

                        <div className="mt-20 text-center text-[11px] text-gray-600 tracking-[0.2em] uppercase opacity-60 font-bold break-all">
                            * 파란색 좌석을 클릭하여 실제 경기장 시야를 압도적인 크기로 확인하세요.
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-600 gap-5">
                        <span className="text-7xl opacity-30">🎫</span>
                        <h3 className="text-2xl font-black mb-4 text-center tracking-tight break-keep">
                            등록된 좌석 정보가 없습니다.
                        </h3>
                    </div>
                )}
            </div>

            {/* ─── 팝업 모달 ( Two-column ) ─── */}
            <ViewImageModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                seatInfo={selectedSeat} 
            />
        </div>
    );
};

export default StadiumSectionDetailPage;