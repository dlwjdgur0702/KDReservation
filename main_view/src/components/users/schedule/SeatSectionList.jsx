// src/components/users/schedule/SeatSectionList.jsx
import { seatSectionSelectors } from "@/store";
import SeatSectionCard from "./SeatSectionCard";

const SeatSectionList = ({ onSectionSelect }) => {
    // zustand store에서 직접 섹션 데이터 가져오기
    const sections = seatSectionSelectors.useSections();
    const loading = seatSectionSelectors.useLoading();
    const error = seatSectionSelectors.useError();

    // 안전한 배열 체크
    const sectionsArray = Array.isArray(sections) ? sections : [];
    const isLoading = loading === true;
    const hasError = error != null;

    // if (isLoading) {
    //     return (
    //         <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
    //             <div className="w-12 h-12 border-4 border-[#4a7c59] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
    //             <p className="text-stone-500">좌석 정보를 불러오는 중...</p>
    //         </div>
    //     );
    // }

    if (hasError) {
        return (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <p className="text-red-500">{error}</p>
            </div>
        );
    }

    if (!sections || sectionsArray.length === 0) {
        return (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <p className="text-stone-500">등록된 좌석 섹션이 없습니다.</p>
            </div>
        );
    }

    return (
        <section className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-headline-kr text-xl font-bold text-stone-700 mb-4">
                좌석 섹션 선택
            </h3>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {sectionsArray.map((section) => (
                    <SeatSectionCard
                        key={section.id}
                        section={section}
                        onSelect={onSectionSelect}
                    />
                ))}
            </div>
        </section>
    );
};

export default SeatSectionList;
