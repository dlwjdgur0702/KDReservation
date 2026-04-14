import React from "react";
import { useNavigate } from "react-router-dom";
import { UserDefaultCard } from "@/components";
import Icons from "@/components/common/Icons";

const MatchSideCard = ({ date, team1, team2, logo1, logo2, role1, role2, venue, scheduleId, isHomeGame, onClick }) => {
    const navigate = useNavigate();

    return (
        <UserDefaultCard>
            {/* <div className="md:col-span-4 bg-white rounded-xl p-6 flex flex-col justify-between border border-stone-200 shadow-md"> */}
            {/* 상단: 날짜 */}
            <div className="mb-6 text-center">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-wider bg-white/60 px-3 py-1 rounded-full">
                    {date}
                </span>
            </div>

            {/* 중단: 팀 로고 및 VS */}
            <div className="flex items-start justify-between gap-2 mb-6">
                {/* 좌측 팀 */}
                <div className="flex flex-col items-center flex-1">
                    <div className="w-16 h-16 mb-3 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden p-2">
                        <img src={logo1} alt={team1} className="w-full h-full object-contain" />
                    </div>
                    <h3 className="font-headline-kr text-lg font-bold uppercase text-center leading-tight">
                        {team1}
                    </h3>
                    <p className="text-stone-400 text-xs uppercase font-semibold tracking-wide mt-1">{role1}</p>
                </div>

                {/* VS 마크 */}
                <div className="text-center mt-3">
                    <span className="text-2xl font-headline text-stone-300 italic uppercase font-bold">VS</span>
                </div>

                {/* 우측 팀 */}
                <div className="flex flex-col items-center flex-1">
                    <div className="w-16 h-16 mb-3 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden p-2">
                        <img src={logo2} alt={team2} className="w-full h-full object-contain" />
                    </div>
                    <h3 className="font-headline-kr text-lg font-bold uppercase text-center leading-tight">
                        {team2}
                    </h3>
                    <p className="text-stone-400 text-xs uppercase font-semibold tracking-wide mt-1">{role2}</p>
                </div>
            </div>

            {/* 하단: 장소 & 예매하기 버튼 */}
            <div className="mt-auto border-t border-stone-200 pt-5 flex justify-between items-center">
                {/* 왼쪽: 장소 텍스트 */}
                <div className="flex items-center gap-1 text-stone-500">
                    <span className="text-sm font-semibold tracking-wide font-headline-kr">경기장 : {venue}</span>
                </div>

                {/* 오른쪽: 예매하기 버튼 */}
                {isHomeGame ? (
                    <button 
                        onClick={onClick || (() => navigate(`/tickets/reserve/${scheduleId}`))}
                        className="bg-[#4a7c59] text-white px-6 py-2.5 rounded-lg font-bold shadow-md hover:translate-y-[-2px] transition-transform uppercase tracking-wide text-sm active:scale-95"
                    >
                        예매하기
                    </button>
                ) : (
                    <button 
                        disabled
                        className="bg-stone-300 text-stone-500 px-6 py-2.5 rounded-lg font-bold cursor-not-allowed uppercase tracking-wide text-sm"
                    >
                        원정 경기
                    </button>
                )}
            </div>
        </UserDefaultCard>
    );
};

export default MatchSideCard;