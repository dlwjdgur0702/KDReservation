// src/components/users/schedule/menus/TransportInfo.jsx
import React from "react";

const TransportInfo = ({ schedule }) => {
    const stadium = schedule?.match?.stadium;

    const TransportSection = ({ title, info, icon }) => (
        <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-[#4a7c59] bg-opacity-10 p-2 rounded-lg">
                    {icon}
                </div>
                <h4 className="text-lg font-bold text-stone-800">{title}</h4>
            </div>
            <p className="text-stone-600 pl-11">{info}</p>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-2xl font-bold text-stone-800 mb-4 flex items-center gap-2">
                    <svg className="w-6 h-6 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    오시는 길
                </h3>
                <p className="text-stone-600">
                    {stadium?.name}에 편리하게 오실 수 있는 방법을 안내해 드립니다.
                </p>
            </div>

            <TransportSection
                title="지하철"
                info={stadium?.subwayInfo || "가장 가까운 지하철역에서 하차 후 도보 10-15분 이내"}
                icon={
                    <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 0H8m0 0l4 4m4-4l4 4" />
                    </svg>
                }
            />

            <TransportSection
                title="버스"
                info={stadium?.busInfo || "야구장 셔틀 버스 운행 (경기일만 운행 가능)"}
                icon={
                    <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 0H8m0 0l4 4m4-4l4 4" />
                    </svg>
                }
            />

            <TransportSection
                title="주차장"
                info={stadium?.parkingInfo || "야구장 대형 주차장 이용 가능 (요금 별도)"}
                icon={
                    <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                }
            />

            <div className="bg-white rounded-2xl shadow-lg p-6">
                <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    네비게이션
                </h4>
                <div className="flex gap-3">
                    <a
                        href={`https://map.naver.com/?query=${encodeURIComponent(stadium?.name + ' 야구장' || '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                    >
                        <span>네이버 지도</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                    </a>
                    <a
                        href={`https://map.kakao.com/?q=${encodeURIComponent(stadium?.name + ' 야구장' || '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors"
                    >
                        <span>카카오맵</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                    </a>
                </div>
            </div>
        </div>
    );
};

export default TransportInfo;
