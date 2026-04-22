// src/components/users/schedule/MatchHeader.jsx
import React from "react";
import { formatDate } from "@/utils/dateUtil";
import ImageView from "@/components/common/ImageView";

const MatchHeader = ({ homeTeam, awayTeam, matchDate }) => {
    if (!homeTeam && !awayTeam) {
        return null;
    }

    // const getTeamLogo = (team) => {
    //     if (!team) return "/default-team-logo.png";
    //     // 백엔드 이미지 API: /api/images/{fileName}
    //     // if (team.logo?.url) {
    //     //     return team.logo.url; // 이미 전체 URL이거나 /api/images/ 경로
    //     // }
    //     if (team.logo?.storedName) {
    //         return `/api/images/${team.logo.storedName}`;
    //     }
    //     return "/default-team-logo.png";
    // };

    const getTeamName = (team) => {
        if (!team) return "---";
        return team.name || "---";
    };

    return (
        <section className="bg-gradient-to-br from-[#f0ece4] to-[#e8e4dc] py-12 px-6">
            <div className="max-w-4xl mx-auto">
                {/* Date Badge */}
                <div className="text-center mb-8">
                    <span className="inline-block bg-[#4a7c59] text-white px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wider">
                        {formatDate(matchDate)}
                    </span>
                </div>

                {/* Teams VS Display */}
                <div className="flex items-center justify-center gap-8 md:gap-16">
                    {/* Home Team */}
                    <div className="text-center">
                        <div className="w-24 h-24 md:w-32 md:h-32 mb-4 mx-auto rounded-full bg-white flex items-center justify-center shadow-lg overflow-hidden p-2">
                            <ImageView 
                                image={homeTeam.logo}
                                alt={getTeamName(homeTeam)}
                                className="w-full h-full object-contain"
                                byURL={homeTeam.id > 10 ? false : true}
                            />
                            {/* <img
                                src={getTeamLogo(homeTeam)}
                                alt={getTeamName(homeTeam)}
                                className="w-full h-full object-contain"
                            /> */}
                        </div>
                        <h2 className="font-headline-kr text-2xl md:text-3xl font-bold text-[#4a7c59]">
                            {getTeamName(homeTeam)}
                        </h2>
                        <p className="text-sm text-stone-500 uppercase tracking-wide mt-1">Home</p>
                    </div>

                    {/* VS Divider */}
                    <div className="text-center">
                        <span className="text-4xl md:text-5xl font-headline text-stone-400 italic font-bold">
                            VS
                        </span>
                    </div>

                    {/* Away Team */}
                    <div className="text-center">
                        <div className="w-24 h-24 md:w-32 md:h-32 mb-4 mx-auto rounded-full bg-white flex items-center justify-center shadow-lg overflow-hidden p-2">
                            <ImageView 
                                image={awayTeam.logo}
                                alt={getTeamName(awayTeam)}
                                className="w-full h-full object-contain"
                                byURL={awayTeam.id > 10 ? false : true}
                            />
                        </div>
                        <h2 className="font-headline-kr text-2xl md:text-3xl font-bold text-[#4a7c59]">
                            {getTeamName(awayTeam)}
                        </h2>
                        <p className="text-sm text-stone-500 uppercase tracking-wide mt-1">Away</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MatchHeader;
