// src/components/users/schedule/ReservationInfo.jsx
import React from "react";
import { formatDateTime } from "@/utils/dateUtil";

const ReservationInfo = ({ schedule, onSelectSeat }) => {
    if (!schedule) return null;

    const stadiumName = schedule.match?.stadium?.name || "---";
    const stadiumAddress = schedule.match?.stadium?.address || "";

    // Calendar Icon SVG
    const CalendarIcon = () => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
    );

    // Stadium/Location Icon SVG
    const StadiumIcon = () => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M3 21h18" />
            <path d="M5 21V7l8-4 8 4v14" />
            <path d="M9 21v-6h6v6" />
            <path d="M9 10a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
        </svg>
    );

    // Arrow Right Icon SVG
    const ArrowRightIcon = () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M5 12h14" />
            <path d="M12 5l7 7-7 7" />
        </svg>
    );

    return (
        <aside className="space-y-6 sticky top-40">
            {/* Reservation Info Section */}
            <div className="bg-gradient-to-br from-[#4a7c59] via-[#3d6b4e] to-[#355c42] text-white rounded-2xl shadow-xl overflow-hidden">
                {/* Decorative Top Pattern */}
                <div className="h-1.5 bg-gradient-to-r from-[#d8f0de] via-white to-[#d8f0de] opacity-30" />

                <div className="p-8">
                    <h3 className="font-headline-kr text-2xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-1 h-7 bg-white/50 rounded-full" />
                        예매 정보
                    </h3>

                    {/* Match Details */}
                    <div className="space-y-5 mb-8">
                        {/* Date Card */}
                        <div className="group flex items-start gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-white/15 group-hover:bg-white/20 transition-colors">
                                <CalendarIcon />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-[#d8f0de] uppercase tracking-wide mb-1">경기 일자</p>
                                <p className="font-bold text-lg leading-tight">
                                    {formatDateTime(schedule.matchDate)}
                                </p>
                            </div>
                        </div>

                        {/* Stadium Card */}
                        <div className="group flex items-start gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-white/15 group-hover:bg-white/20 transition-colors">
                                <StadiumIcon />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-[#d8f0de] uppercase tracking-wide mb-1">경기장</p>
                                <p className="font-bold text-lg leading-tight">
                                    {stadiumName}
                                </p>
                                {stadiumAddress && (
                                    <p className="text-sm text-[#d8f0de] mt-1 line-clamp-2">
                                        {stadiumAddress}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CTA Button */}
                    <button
                        onClick={onSelectSeat}
                        className="group relative w-full bg-white text-[#4a7c59] py-4 px-6 rounded-xl font-bold text-lg hover:bg-[#f0ece4] transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-3 overflow-hidden"
                    >
                        <span className="relative z-10">좌석 선택하기</span>
                        <span className="relative z-10 group-hover:translate-x-1 transition-transform duration-300">
                            <ArrowRightIcon />
                        </span>
                        {/* Button hover effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                    </button>

                    {/* Additional Info */}
                    <div className="mt-6 pt-5 border-t border-white/20">
                        <div className="flex items-start gap-2 text-xs text-[#d8f0de]">
                            <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 16v-4" />
                                <path d="M12 8h.01" />
                            </svg>
                            <p>
                                좌석 선택 후 결제까지 <span className="font-semibold text-white">15분 내</span>에 완료해주세요.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Decorative Bottom Pattern */}
                <div className="h-1.5 bg-gradient-to-r from-[#d8f0de] via-white to-[#d8f0de] opacity-30" />
            </div>
        </aside>
    );
};

export default ReservationInfo;
