import { NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/headerlogo333.png";
import Icons from "../../components/common/Icons";
import Blogo from "../../assets/doosanBears.png";
import Elogo from "../../assets/hanhwaEagles.png";
import Llogo from "../../assets/ssgLanders.png";
import Tlogo from "../../assets/kiaTigers.png";
import Glogo from "../../assets/lotteGiants.png";
import Hlogo from "../../assets/kiwoomHeros.png";
import { useEffect, useState } from "react";
import { scheduleActions, scheduleSelectors } from "../../store";
import React from "react";
import MatchSideCard from "../../components/users/MatchSideCard";
import { UserDefaultCard } from "../../components/common/card";

const MainPage = () => {
    const navigate = useNavigate();
    const schedules = scheduleSelectors.useSchedules()

    useEffect(() => {
        scheduleActions.fetchSchedules({page: 1, size: 10})
    }, [])

    const IMAGE_BASE_URL = 'http://localhost:8080';

    const getLogoUrl = (team) => {
        if (!team?.logo?.url) return null;
        if (team.logo.url.startsWith('http')) return team.logo.url;
        return `${IMAGE_BASE_URL}${team.logo.url}`;
    };

    const [isLoggedIn, setIsLoggedIn] = useState(true);

    const NavLink = ({ label, active }) => (
        <a
            href="#"
            className={`${active ? 'text-[#4a7c59] font-bold border-b-2 border-[#4a7c59]' : 'text-stone-600 font-medium'
                } pb-1 hover:text-[#4a7c59] transition-colors`}
        >
            {label}
        </a>
    );

    const TeamDisplay = ({ team, role }) => (
        <div className="text-center sm:text-left">
            <div className="w-20 h-20 mb-4 mx-auto sm:mx-0 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden">
                {team?.logo?.url ? (
                    <img src={getLogoUrl(team)} alt={team.name} className="w-14 h-14 object-contain" />
                ) : (
                    <span className="material-symbols-outlined text-2xl text-stone-200">sports_baseball</span>
                )}
            </div>
            <h3 className="font-headline text-3xl font-bold uppercase">{team?.name || "TBD"}</h3>
            <p className="text-stone-400 text-sm uppercase font-semibold tracking-wide">{role}</p>
        </div>
    );

    
    const MyTicketCard = () => (
        
        // <div className="md:col-span-4 bg-[#4a7c59] text-white rounded-xl p-8 flex flex-col justify-between relative overflow-hidden group shadow-lg">
        <UserDefaultCard bgColor="bg-[#4a7c59]" textColor="text-white" borderColor="">
            {/* 장식용 원형 패턴 */}
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            {isLoggedIn ? (
                // 로그인 O: 예매 내역 표시
                <>
                    <div className="flex flex-col items-center justify-center h-full text-center py-6">
                        <span className="material-symbols-outlined text-5xl text-white/50 mb-4">confirmation_number</span>
                        <h3 className="text-xl font-headline-kr font-bold mb-2">예매된 경기가 없습니다</h3>
                        <p className="text-sm text-[#d8f0de] mb-6">지금 바로 다음 경기를<br />예매해보세요!</p>
                        <button
                            onClick={() => navigate("/tickets/reserve")}
                            className="w-full bg-white text-[#4a7c59] py-3 rounded-lg font-bold hover:bg-stone-100 transition-colors"
                        >
                            경기 예매하기
                        </button>
                    </div>
                </>
            ) : (
                // 로그인 X: 로그인 유도
                <div className="flex flex-col items-center justify-center h-full text-center">
                    <span className="material-symbols-outlined text-5xl text-white/50 mb-4">local_activity</span>
                    <h3 className="text-xl font-headline-kr font-bold mb-2">예매한 티켓이 있나요?</h3>
                    <p className="text-sm text-[#d8f0de] mb-6">로그인하고 나의 예매내역과<br />모바일 티켓을 바로 확인하세요.</p>
                    <button
                        onClick={() => navigate("/login")}
                        className="w-full bg-white text-[#4a7c59] py-3 rounded-lg font-bold hover:bg-stone-100 transition-colors"
                    >
                        로그인하기
                    </button>
                </div>
            )}
            </UserDefaultCard>

    );



    return (
        <div>
            
            <main>
                {/* Hero Section */}
                <section className="relative min-h-[600px] flex items-center overflow-hidden">
                    <div className="absolute inset-0 z-0">
                        {/* 🌟 수정 포인트: img 태그를 닫는 태그 방식에서 셀프 클로징 방식으로 변경 */}
                        <img
                            alt="Baseball Stadium"
                            className="w-full h-full object-cover brightness-[0.7] saturate-[0.8]"
                            src="https://images.unsplash.com/photo-1508344928928-7165b67de128?q=80&w=2070"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-stone-900/60 to-transparent"></div>
                    </div>

                    <div className="relative z-10 max-w-7xl mx-auto px-6 w-full py-20">
                        <div className="max-w-2xl">
                            <h1 className="font-headline text-7xl md:text-8xl text-white mb-6 leading-none uppercase italic font-semibold">
                                오늘의 <br /><span className="text-[#c8e8d0]">야구 경기는?</span>
                            </h1>
                            <p className="text-lg md:text-xl text-stone-300 mb-10 max-w-lg leading-relaxed">
                                HIT3에서 야구장의 재미와 즐거움을 경험해보세요.
                            </p>

                    
                        </div>
                    </div>
                </section>

                {/* Featured Matches */}
                <section className="py-24 max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
                        <div>
                            <span className="text-[#705c30] font-bold uppercase tracking-[0.2em] text-xs">
                                Summer Season
                            </span>
                            <h2 className="font-headline-kr text-5xl text-on-surface mt-2 uppercase tracking-wide">다가오는 경기</h2>
                        </div>
                        <button 
                            onClick={() => navigate("/tickets/reserve")}
                            className="text-[#4a7c59] font-bold flex items-center gap-1 hover:underline uppercase tracking-wide text-sm"
                        >
                            View Full Schedule<Icons.arrowRight />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        {/* Main Featured Matches */}
                        {schedules && schedules.length > 0 ? (
                            <div className="md:col-span-8 bg-[#f0ece4] rounded-xl p-8 flex flex-col justify-between relative overflow-hidden group shadow-sm border border-stone-200">
                                <div className="relative z-10">
                                    <div className="bg-[#c4a66a] text-white px-4 py-1.5 rounded-full text-xs font-bold inline-block mb-6 uppercase tracking-wider">
                                        오늘의 경기
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-12">
                                        <TeamDisplay team={schedules[0].match?.homeTeam} role="Home" />
                                        <div className="text-center">
                                            <span className="text-4xl font-headline text-stone-500 italic uppercase font-bold">VS</span>
                                            <div className="mt-4 px-4 py-1 bg-white/50 rounded-full font-bold text-[#4a7c59] text-sm uppercase tracking-wide">
                                                {schedules[0].matchDate ? new Date(schedules[0].matchDate).toLocaleString('en-US', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : "Coming Soon"}
                                            </div>
                                        </div>
                                        <TeamDisplay team={schedules[0].match?.awayTeam} role="Away" />
                                    </div>
                                </div>

                                <div className="mt-12 flex justify-between items-center relative z-10">
                                    <p className="text-m text-stone-500 max-w-xs font-semibold">경기장 : {schedules[0].match?.stadium?.name || "TBD"}</p>
                                    {schedules[0].match?.homeTeam?.myTeam ? (
                                        <button 
                                            onClick={() => navigate(`/tickets/reserve/${schedules[0].id}`)}
                                            className="bg-[#4a7c59] text-white px-8 py-3 rounded-lg font-bold shadow-lg hover:translate-y-[-2px] transition-transform uppercase tracking-wide active:scale-95"
                                        >
                                            예매하기
                                        </button>
                                    ) : (
                                        <button 
                                            disabled
                                            className="bg-stone-300 text-stone-500 px-8 py-3 rounded-lg font-bold cursor-not-allowed uppercase tracking-wide"
                                        >
                                            원정 경기
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="md:col-span-8 bg-[#f0ece4] rounded-xl p-8 flex items-center justify-center border border-stone-200">
                                <p className="text-stone-500 font-bold uppercase tracking-widest">No Matches Scheduled</p>
                            </div>
                        )}

                        <MyTicketCard />

                        {/* Side Match Cards */}
                        {schedules && schedules.slice(1).map((schedule) => (
                            <MatchSideCard 
                                key={schedule.id}
                                date={new Date(schedule.matchDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                                team1={schedule.match?.homeTeam?.name} 
                                team2={schedule.match?.awayTeam?.name} 
                                logo1={getLogoUrl(schedule.match?.homeTeam) || Llogo} 
                                logo2={getLogoUrl(schedule.match?.awayTeam) || Elogo} 
                                role1="Home" 
                                role2="Away" 
                                venue={schedule.match?.stadium?.name} 
                                isHomeGame={schedule.match?.homeTeam?.myTeam}
                                onClick={() => schedule.match?.homeTeam?.myTeam && navigate(`/tickets/reserve/${schedule.id}`)}
                            />
                        ))}

                    </div>
                </section>
            </main>

            <div className="flex justify-center mt-12 mb-8 font-bold w-full">Paging 넣을 자리</div>

            
           
        </div>
    );
};

export default MainPage;