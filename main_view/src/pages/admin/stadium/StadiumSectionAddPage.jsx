import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const StadiumSectionAddPage = () => {
    const navigate = useNavigate();
    
    // 입력 폼 상태 관리
    const [formData, setFormData] = useState({
        sectionName: '',
        floor: '',
        price: '',
        status: '정상'
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("새 구역 등록 데이터:", formData);
        // 여기서 API 요청 로직 추가 예정
        alert("구역이 성공적으로 추가되었습니다.");
        navigate("/admin/stadiums"); // 목록으로 돌아가기
    };

    return (
        <div className="p-8 min-h-screen text-white relative">
            {/* 상단 네비게이션 헤더 */}
            <div className="flex flex-col mb-10">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-400 hover:text-primary transition-colors mb-4 group"
                >
                    <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
                    <span className="text-sm">목록으로</span>
                </button>
                
                <div className="flex items-center gap-3">
                    <div className="w-2 h-8 bg-primary rounded-full" />
                    <h2 className="text-3xl font-bold tracking-tight">
                        구역 <span className="text-primary">추가</span>
                    </h2>
                </div>
            </div>

            {/* 메인 폼 카드 */}
            <div className="max-w-3xl mx-auto">
                <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl">
                    <div className="space-y-8">
                        {/* 구역 이름 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">구역 이름</label>
                            <input
                                type="text"
                                name="sectionName"
                                placeholder="예: VIP 라운지"
                                value={formData.sectionName}
                                onChange={handleChange}
                                className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-gray-600"
                                required
                            />
                        </div>

                        {/* 층수 / 총수 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">층수</label>
                            <input
                                type="text"
                                name="floor"
                                placeholder="예: 2 (층수만 입력)"
                                maxLength="1"
                                value={formData.floor}
                                onChange={handleChange}
                                className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-gray-600"
                                required
                            />
                        </div>

                        {/* 가격 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">가격 (원)</label>
                            <input
                                type="number"
                                name="price"
                                placeholder="예: 172000"
                                value={formData.price}
                                onChange={handleChange}
                                className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-gray-600 font-mono text-primary font-bold text-lg"
                                required
                            />
                        </div>

                        {/* 상태 */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">상태</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 transition-all appearance-none cursor-pointer"
                            >
                                <option value="정상">정상 운영</option>
                                <option value="공사중">공사중</option>
                                <option value="폐쇄">일시 폐쇄</option>
                            </select>
                        </div>
                    </div>

                    {/* 하단 버튼 영역 */}
                    <div className="flex items-center justify-center gap-4 mt-12">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="px-10 py-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold transition-all text-gray-300"
                        >
                            취소
                        </button>
                        <button
                            type="submit"
                            className="px-12 py-3.5 rounded-2xl bg-primary hover:bg-primary-hover font-extrabold shadow-lg shadow-primary/20 transition-all active:scale-95"
                        >
                            추가하기
                        </button>
                    </div>
                </form>
            </div>
            
            {/* 장식용 배경 요소 */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
        </div>
    );
};

export default StadiumSectionAddPage;