// src/components/users/schedule/ReservationInfo.jsx
import React from "react";
import { formatDateTime } from "@/utils/dateUtil";

const ReservationInfo = ({ schedule, onSelectSeat }) => {
    if (!schedule) return null;

    const stadiumName = schedule.match?.stadium?.name || "---";
    const stadiumAddress = schedule.match?.stadium?.address || "";

    return (
        <aside className="space-y-6 sticky top-40">
            {/* Reservation Info Section */}
            <div className="bg-[#4a7c59] text-white rounded-2xl shadow-xl p-8">
                <h3 className="font-headline-kr text-2xl font-bold mb-6">
                    예매 정보
                </h3>

                {/* Match Details */}
                <div className="space-y-4 mb-8">
                    <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-2xl">calendar_today</span>
                        <div>
                            <p className="text-sm text-[#d8f0de]">경기 일자</p>
                            <p className="font-bold text-lg">
                                {formatDateTime(schedule.matchDate)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-2xl">stadium</span>
                        <div>
                            <p className="text-sm text-[#d8f0de]">경기장</p>
                            <p className="font-bold text-lg">
                                {stadiumName}
                            </p>
                            {stadiumAddress && (
                                <p className="text-sm text-[#d8f0de]">
                                    {stadiumAddress}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* CTA Button */}
                <button
                    onClick={onSelectSeat}
                    className="w-full bg-white text-[#4a7c59] py-4 rounded-xl font-bold text-lg hover:bg-[#f0ece4] transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                    <span>좌석 선택하기</span>
                    <span className="material-symbols-outlined">arrow_forward</span>
                </button>

                {/* Additional Info */}
                <div className="mt-6 pt-6 border-t border-white/20">
                    <p className="text-xs text-[#d8f0de] text-center">
                        * 좌석 선택 후 결제까지 15분 내에 완료해주세요.
                    </p>
                </div>
            </div>
        </aside>
    );
};

export default ReservationInfo;
