import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const StadiumSectionModifyPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // 1. 입력 폼 상태 관리 (AddPage의 구조와 통일)
    const [formData, setFormData] = useState({
        sectionName: '',
        floor: '',
        price: '',
        status: '정상 운영'
    });

    // 2. 기존 데이터 로드 (수정 모드 필수 로직)
    useEffect(() => {
        // 실제 API 호출 시: axios.get(`/api/sections/${id}`).then(res => setFormData(res.data))
        const fetchExistingData = {
            sectionName: "내야 B4",
            floor: "2",
            price: "72000",
            status: "정상 운영"
        };
        setFormData(fetchExistingData);
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(`구역 ID ${id} 수정 데이터:`, formData);
        alert("구역 정보가 성공적으로 수정되었습니다.");
        navigate(-1);
    };

    return (
        <div className="p-12 min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
            {/* 장식용 배경 요소 (AddPage와 통일) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#94c08d]/5 rounded-full blur-[120px] -z-10" />

            <div className="w-full max-w-3xl flex flex-col">
                {/* 상단 네비게이션 헤더 */}
                <div className="flex flex-col mb-10">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center text-gray-500 hover:text-[#94c08d] transition-colors mb-4 group w-fit"
                    >
                        <span className="mr-2 group-hover:-translate-x-1 transition-transform text-lg">←</span>
                        <span className="text-sm">돌아가기</span>
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="w-2 h-8 bg-[#94c08d] rounded-full shadow-[0_0_15px_rgba(148,192,141,0.3)]" />
                        <h2 className="text-3xl font-bold tracking-tight text-white">
                            구역 <span className="text-[#94c08d]">정보 수정</span>
                        </h2>
                    </div>
                </div>

                {/* 메인 폼 카드 (AddPage의 스타일 + 수정 페이지용 색상) */}
                <form onSubmit={handleSubmit} className="bg-[#202127]/80 backdrop-blur-xl border border-white/5 p-12 rounded-[2.5rem] shadow-2xl">
                    <div className="space-y-8">
                        {/* 구역 이름 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Section Name</label>
                            <input
                                type="text"
                                name="sectionName"
                                value={formData.sectionName}
                                onChange={handleChange}
                                className="w-full bg-[#2a2c33] border border-white/5 rounded-2xl px-6 py-4 text-gray-200 focus:outline-none focus:border-[#94c08d]/50 focus:ring-1 focus:ring-[#94c08d]/20 transition-all"
                                required
                            />
                        </div>

                        {/* 층수 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Floor</label>
                            <input
                                type="text"
                                name="floor"
                                value={formData.floor}
                                onChange={handleChange}
                                className="w-full bg-[#2a2c33] border border-white/5 rounded-2xl px-6 py-4 text-gray-200 focus:outline-none focus:border-[#94c08d]/50 focus:ring-1 focus:ring-[#94c08d]/20 transition-all"
                                required
                            />
                        </div>

                        {/* 가격 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Price (KRW)</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                className="w-full bg-[#2a2c33] border border-white/5 rounded-2xl px-6 py-4 focus:outline-none focus:border-[#94c08d]/50 focus:ring-1 focus:ring-[#94c08d]/20 transition-all font-mono text-[#94c08d] font-bold text-lg"
                                required
                            />
                        </div>

                        {/* 상태 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Status</label>
                            <div className="relative">
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full bg-[#2a2c33] border border-white/5 rounded-2xl px-6 py-4 text-gray-200 focus:outline-none focus:border-[#94c08d]/50 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="정상 운영">정상 운영</option>
                                    <option value="공사 중">공사 중</option>
                                    <option value="폐쇄">폐쇄</option>
                                </select>
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">▼</span>
                            </div>
                        </div>
                    </div>

                    {/* 하단 버튼 영역 */}
                    <div className="flex items-center justify-center gap-5 mt-14">
                        {/* 저장 버튼 (왼쪽으로 이동, flex-1로 크기 동일화) */}
                        <button
                            type="submit"
                            className="flex-1 py-4.5 rounded-2xl bg-[#94c08d] hover:bg-[#a5d19e] text-[#14151a] font-black shadow-lg shadow-[#94c08d]/10 transition-all active:scale-95"
                        >
                            변경 사항 저장하기
                        </button>

                        {/* 취소 버튼 (오른쪽으로 이동, flex-1로 크기 동일화) */}
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="flex-1 py-4.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 font-bold transition-all text-gray-400"
                        >
                            취소
                        </button>
                    </div>
                </form>

                <p className="mt-10 text-center text-[10px] text-gray-600 tracking-[0.3em] uppercase opacity-40">
                    HIT3 Stadium Management System
                </p>
            </div>
        </div>
    );
};

export default StadiumSectionModifyPage;