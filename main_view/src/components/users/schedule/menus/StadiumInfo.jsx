// src/components/users/schedule/menus/StadiumInfo.jsx
import React from "react";

const StadiumInfo = ({ schedule }) => {
    const stadium = schedule?.match?.stadium;

    const InfoItem = ({ label, value, icon }) => (
        <div className="flex items-start gap-4 p-4 bg-stone-50 rounded-lg">
            <div className="bg-[#4a7c59] bg-opacity-10 p-2 rounded-lg">
                {icon}
            </div>
            <div className="flex-1">
                <div className="text-sm text-stone-500 mb-1">{label}</div>
                <div className="font-medium text-stone-800">{value || '-'}</div>
            </div>
        </div>
    );

    // 야구장 특화 정보
    const baseballFeatures = [
        { icon: "⚾", label: "다이아몬드", value: stadium?.diamondSize || "야구장 규격" },
        { icon: "🏟️", label: "수석석", value: stadium?.premiumSeats ? "홈플레이트 뒤" : "홈플레이트 후방" },
        { icon: "🎯", label: "불펜", value: stadium?.bullpen ? "양팀 불펜 운영" : "불펜 구역 별도" },
        { icon: "🅿️", label: "야구장편의점", value: "야구장 특화 상점 운영" },
    ];

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-2xl font-bold text-stone-800 mb-2">
                    {stadium?.name || '야구장 정보'}
                </h3>
                {stadium?.address && (
                    <p className="text-stone-600">{stadium.address}</p>
                )}
            </div>

            <div className="space-y-4">
                <InfoItem
                    label="주소"
                    value={stadium?.address || '주소 정보 없음'}
                    icon={
                        <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    }
                />
                <InfoItem
                    label="수용 인원"
                    value={stadium?.capacity ? `${stadium.capacity.toLocaleString()}명` : '-'}
                    icon={
                        <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    }
                />
                <InfoItem
                    label="주차"
                    value={stadium?.parkingAvailable ? '넓은 주차장 운영 (야구장 전용)' : '주차 가능'}
                    icon={
                        <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    }
                />
                <InfoItem
                    label="야구장 특징"
                    value="천연잔좌석, 프리미엄석, 스카이박스 등"
                    icon={
                        <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h1.952a1 1 0 00.95-.69l1.519-4.674a1 1 0 00-1.902 0M11 5a2 2 0 114 0 2 2 0 01-4 0" />
                        </svg>
                    }
                />
            </div>

            {/* 야구장 특화 정보 */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
                <h4 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    야구장 특화 정보
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {baseballFeatures.map((feature, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-stone-50 rounded-lg">
                            <span className="text-2xl">{feature.icon}</span>
                            <div>
                                <div className="font-medium text-stone-700">{feature.label}</div>
                                <div className="text-sm text-stone-500">{feature.value}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 좌석 구역 안내 */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
                <h4 className="text-lg font-bold text-stone-800 mb-4">좌석 구역 안내</h4>
                <div className="space-y-3 text-sm text-stone-600">
                    <div className="flex items-start gap-2">
                        <span className="text-[#4a7c59] mt-1">●</span>
                        <span><strong className="text-stone-700">프리미엄석</strong>: 홈플레이트 바로 뒤 최고의 좌석</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-[#4a7c59] mt-1">●</span>
                        <span><strong className="text-stone-700">스카이박스</strong>: 3루 측 야구장 전체를 내려다보는 특별석</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-[#4a7c59] mt-1">●</span>
                        <span><strong className="text-stone-700">외야석</strong>: 넓은 잔디및 공간과 캠핑 가능</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-[#4a7c59] mt-1">●</span>
                        <span><strong className="text-stone-700">내야석</strong>: 1루/3루 측 가까운 관전</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-[#4a7c59] mt-1">●</span>
                        <span><strong className="text-stone-700">불펜석</strong>: 투수/타자 워밍업을 가장 가까이서 관람</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StadiumInfo;
