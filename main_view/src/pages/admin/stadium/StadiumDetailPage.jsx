import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

//구장 관리 페이지 초기 화면
const StadiumDetailPage = () => {
    const [stadium, setStadium] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Mock Data
        const mockData = {
            name: "인천 SSG 랜더스 필드",
            address: "인천 어딘가",
            capacity: "24000",
            established: "2000.03.01",
            sections: [
                { id: 1, name: "내야 B4", seats: 52, price: 72000, status: "정상" }
            ]
        };
        setStadium(mockData);
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-400">로딩 중...</div>;
    if (!stadium) return <div className="p-8 text-center text-red-400">등록된 홈구장 정보가 없습니다.</div>;

    return (
        <div className="p-8 min-h-screen text-white">
            {/* 상단 헤더 영역 */}
            <div className="flex justify-between items-end mb-10">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-2 h-8 bg-primary rounded-full" />
                        <h2 className="text-3xl font-bold tracking-tight text-white">
                            구장 <span className="text-primary">관리</span>
                        </h2>
                    </div>
                    <p className="text-gray-400 ml-5 text-sm">구장의 상세 정보와 구역별 설정을 관리합니다.</p>
                </div>
                <button onClick={() => navigate("section")} className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-95">
                    + 구역 추가
                </button>
            </div>

            {/* 상단 구장 기본 정보 카드 그리드 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                {[
                    { label: "구장 이름", value: stadium.name },
                    { label: "주소", value: stadium.address },
                    { label: "수용 인원", value: `${Number(stadium.capacity).toLocaleString()}명` },
                    { label: "설립 연도", value: stadium.established },
                ].map((info, idx) => (
                    <div key={idx} className="relative group overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl transition-all hover:bg-white/10">
                        <div className="flex flex-col items-center text-center relative z-10">
                            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <div className="w-4 h-4 bg-primary rounded-full shadow-[0_0_15px_rgba(34,197,94,0.6)]" />
                            </div>
                            <span className="text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">{info.label}</span>
                            <span className="text-lg font-bold text-white tracking-tight">{info.value}</span>
                        </div>
                        {/* 카드 배경 장식 */}
                        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
                    </div>
                ))}
            </div>

            {/* 하단 섹션 리스트 */}
            <div className="space-y-6">
                <h3 className="text-xl font-semibold text-white/90 mb-4 px-1">등록된 구역 정보</h3>
                {stadium.sections.map((section) => (
                    <div key={section.id}
                    onClick={() => navigate(`${section.id}`)}
                    className="group bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] flex items-center justify-between hover:border-primary/30 transition-all shadow-xl">
                        <div className="flex items-center gap-16">
                            {/* 사진 플레이스홀더 */}
                            <div className="relative w-40 h-28 bg-dark-bg rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden group-hover:border-primary/20">
                                <span className="text-gray-600 font-bold tracking-widest uppercase italic">Photo</span>
                                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            
                            {/* 정보 섹션 */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-16 gap-y-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Section</p>
                                    <p className="text-xl font-black text-white">{section.name}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Capacity</p>
                                    <p className="text-xl font-black text-white">{section.seats}석</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Price</p>
                                    <p className="text-xl font-black text-primary italic">₩{section.price.toLocaleString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Status</p>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                                        <p className="text-xl font-black text-white">{section.status}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pr-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-primary">
                            <span className="text-2xl">→</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StadiumDetailPage;