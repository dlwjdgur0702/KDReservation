// src/components/users/schedule/menus/PlayerLineup.jsx
import React from "react";

const PlayerLineup = ({ schedule }) => {
    // 야구 라인업 더미 데이터
    const homeBattingOrder = [
        { number: 1, name: "김타자", position: "중견도", batting: "0.300" },
        { number: 2, name: "이2루", position: "2루", batting: "0.280" },
        { number: 3, name: "백3루", position: "3루", batting: "0.270" },
        { number: 4, name: "최단타", position: "지명타자", batting: "0.310" },
        { number: 5, name: "정외야", position: "외야", batting: "0.290" },
        { number: 6, name: "포수", position: "포수", batting: "0.250" },
        { number: 7, name: "유내야", position: "내야", batting: "0.260" },
        { number: 8, name: "조중견", position: "2루", batting: "0.275" },
        { number: 9, name: "투수", position: "투수", batting: "0.150" },
    ];

    const awayBattingOrder = [
        { number: 11, name: "홍타자", position: "중견도", batting: "0.295" },
        { number: 22, name: "강2루", position: "2루", batting: "0.285" },
        { number: 33, name: "유3루", position: "3루", batting: "0.265" },
        { number: 44, name: "조단타", position: "지명타자", batting: "0.320" },
        { number: 55, name: "진외야", position: "외야", batting: "0.288" },
        { number: 6, name: "한포수", position: "포수", batting: "0.245" },
        { number: 77, name: "姜내야", position: "유격내야", batting: "0.255" },
        { number: 88, name: "柳유격", position: "유격내야", batting: "0.270" },
        { number: 99, name: "朴투수", position: "선발투수", batting: "0.140" },
    ];

    const getPositionColor = (position) => {
        const colors = {
            "투수": "bg-red-100 text-red-700",
            "포수": "bg-blue-100 text-blue-700",
            "1루": "bg-green-100 text-green-700",
            "2루": "bg-green-100 text-green-700",
            "3루": "bg-green-100 text-green-700",
            "유격내야": "bg-green-100 text-green-700",
            "내야": "bg-green-100 text-green-700",
            "중견도": "bg-amber-100 text-amber-700",
            "지명타자": "bg-purple-100 text-purple-700",
            "외야": "bg-orange-100 text-orange-700",
        };
        return colors[position] || "bg-stone-100 text-stone-700";
    };

    const getPositionLabel = (position) => {
        const labels = {
            "투수": "P",
            "포수": "C",
            "1루": "1B",
            "2루": "2B",
            "3루": "3B",
            "유격내야": "U",
            "내야": "IF",
            "중견도": "SS",
            "지명타자": "DH",
            "외야": "OF",
        };
        return labels[position] || position;
    };

    const BattingOrderCard = ({ team, battingOrder, isHome, starterPitcher }) => (
        <div className={`bg-white rounded-2xl shadow-lg p-6 ${isHome ? '' : 'mt-6'}`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-stone-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#4a7c59]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {team?.name || '팀명'}
                    {isHome && <span className="text-sm font-normal text-stone-500">(홈)</span>}
                    {!isHome && <span className="text-sm font-normal text-stone-500">(어웨이)</span>}
                </h3>
                <span className="bg-stone-100 text-stone-700 px-3 py-1 rounded-full text-sm font-medium">
                    타순
                </span>
            </div>

            {/* 선발 투수 표시 */}
            {starterPitcher && (
                <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex items-center gap-2">
                        <span className="text-red-700 font-bold text-sm">선발 투수:</span>
                        <span className="text-red-600 font-medium">{starterPitcher}</span>
                    </div>
                </div>
            )}

            {/* 타순 표 */}
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b-2 border-stone-200">
                            <th className="py-2 px-3 text-left text-stone-600 font-semibold">타순</th>
                            <th className="py-2 px-3 text-left text-stone-600 font-semibold">번호</th>
                            <th className="py-2 px-3 text-left text-stone-600 font-semibold">이름</th>
                            <th className="py-2 px-3 text-left text-stone-600 font-semibold">포지션</th>
                            <th className="py-2 px-3 text-left text-stone-600 font-semibold">타율</th>
                        </tr>
                    </thead>
                    <tbody>
                        {battingOrder.map((player, index) => (
                            <tr key={player.number} className="border-b border-stone-100 hover:bg-stone-50">
                                <td className="py-3 px-3 font-bold text-[#4a7c59]">{index + 1}</td>
                                <td className="py-3 px-3">
                                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-xs ${getPositionColor(player.position)}`}>
                                        {player.number}
                                    </span>
                                </td>
                                <td className="py-3 px-3 font-medium text-stone-700">{player.name}</td>
                                <td className="py-3 px-3">
                                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${getPositionColor(player.position)}`}>
                                        {getPositionLabel(player.position)}
                                        <span className="text-xs">({player.position})</span>
                                    </span>
                                </td>
                                <td className="py-3 px-3 font-mono text-stone-600">{player.batting}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 벤치 표시 */}
            <div className="mt-4 pt-4 border-t border-stone-200">
                <div className="flex gap-2 flex-wrap text-xs">
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-red-100"></span>
                        <span className="text-stone-600">투수(P)</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-blue-100"></span>
                        <span className="text-stone-600">포수(C)</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-green-100"></span>
                        <span className="text-stone-600">내야수(1B, 2B, 3B, SS)</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-orange-100"></span>
                        <span className="text-stone-600">외야수(LF, CF, RF)</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-purple-100"></span>
                        <span className="text-stone-600">지명타자(DH)</span>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <BattingOrderCard
                team={schedule?.match?.homeTeam}
                battingOrder={homeBattingOrder}
                starterPitcher="김선발"
                isHome={true}
            />
            <BattingOrderCard
                team={schedule?.match?.awayTeam}
                battingOrder={awayBattingOrder}
                starterPitcher="이선발"
                isHome={false}
            />
        </div>
    );
};

export default PlayerLineup;
