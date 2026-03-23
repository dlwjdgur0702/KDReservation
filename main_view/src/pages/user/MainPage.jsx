import { NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/headerlogo333.png";
import Icons from "../../components/team/Icons";
import Blogo from "../../assets/doosanBears.png";
import Elogo from "../../assets/hanhwaEagles.png";
import Llogo from "../../assets/ssgLanders.png";
import Tlogo from "../../assets/kiaTigers.png";
import Glogo from "../../assets/lotteGiants.png";
import Hlogo from "../../assets/kiwoomHeros.png";
import { useEffect, useState } from "react";
import { scheduleActions, scheduleSelectors } from "../../store";
import React from "react";

const MainPage = () => {
    const navigate = useNavigate();
    const schedules = scheduleSelectors.useSchedules()

    useEffect(() => {
        scheduleActions.fetchSchedules({page: 1, size: 3})
    }, [])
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

    const TeamDisplay = ({ name, role }) => (
        <div className="text-center sm:text-left">
            <div className="w-20 h-20 mb-4 mx-auto sm:mx-0 rounded-full bg-white flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-2xl text-stone-200">sports_baseball</span>
            </div>
            <h3 className="font-headline text-3xl font-bold uppercase">{name}</h3>
            <p className="text-stone-400 text-sm uppercase font-semibold tracking-wide">{role}</p>
        </div>
    );

    

    // const MatchSideCard = ({ date, team1, team2, logo1, logo2, role1, role2, venue }) => (
    //     <div className="md:col-span-4 bg-[#f5f1ea] rounded-xl p-6 flex flex-col justify-between border border-stone-200">

    //         {/* 상단: 날짜 */}
    //         <div className="mb-6 text-center">
    //             <span className="text-xs font-bold text-stone-500 uppercase tracking-wider bg-white/60 px-3 py-1 rounded-full">
    //                 {date}
    //             </span>
    //         </div>

    //         {/* 중단: 팀 로고 및 VS */}
    //         <div className="flex items-start justify-between gap-2 mb-6">
    //             {/* 좌측 팀 */}
    //             <div className="flex flex-col items-center flex-1">
    //                 <div className="w-16 h-16 mb-3 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden p-2">
    //                     <img src={logo1} alt={team1} className="w-full h-full object-contain" />
    //                 </div>
    //                 <h3 className="font-headline-kr text-lg font-bold uppercase text-center leading-tight">
    //                     {team1}
    //                 </h3>
    //                 <p className="text-stone-400 text-xs uppercase font-semibold tracking-wide mt-1">{role1}</p>
    //             </div>

    //             {/* VS 마크 */}
    //             <div className="text-center mt-3">
    //                 <span className="text-2xl font-headline text-stone-300 italic uppercase font-bold">VS</span>
    //             </div>

    //             {/* 우측 팀 */}
    //             <div className="flex flex-col items-center flex-1">
    //                 <div className="w-16 h-16 mb-3 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden p-2">
    //                     <img src={logo2} alt={team2} className="w-full h-full object-contain" />
    //                 </div>
    //                 <h3 className="font-headline-kr text-lg font-bold uppercase text-center leading-tight">
    //                     {team2}
    //                 </h3>
    //                 <p className="text-stone-400 text-xs uppercase font-semibold tracking-wide mt-1">{role2}</p>
    //             </div>
    //         </div>

    //         {/* 하단: 장소 & 예매하기 버튼 */}
    //         <div className="mt-auto border-t border-stone-200 pt-5 flex justify-between items-center">
    //             {/* 왼쪽: 장소 아이콘과 텍스트 */}
    //             <div className="flex items-center gap-1 text-stone-500">
    //                 <span className="material-symbols-outlined text-sm">경기장_</span>
    //                 <span className="text-sm font-semibold tracking-wide font-headline-kr">{venue}</span>
    //             </div>

    //             {/* 오른쪽: 예매하기 버튼 */}
    //             <button className="bg-[#4a7c59] text-white px-6 py-2.5 rounded-lg font-bold shadow-md hover:translate-y-[-2px] transition-transform uppercase tracking-wide text-sm">
    //                 예매하기
    //             </button>
    //         </div>
    //     </div>
    // );

    const MyTicketCard = () => (
        <div className="md:col-span-4 bg-[#4a7c59] text-white rounded-xl p-8 flex flex-col justify-between relative overflow-hidden group shadow-lg">
            {/* 장식용 원형 패턴 */}
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            {isLoggedIn ? (
                // 로그인 O: 예매 내역 표시
                <>
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <span className="bg-white text-[#4a7c59] px-3 py-1 rounded-full text-xs font-bold font-headline-kr">
                                D-6
                            </span>
                            <span className="material-symbols-outlined text-white/80">경기장 : 인천 SSG 랜더스필드</span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#d8f0de] mb-1">나의 다음 직관 경기</h4>
                        <h3 className="text-2xl font-headline-kr font-bold mb-4 leading-snug">
                            SSG 랜더스 <br /> <span className="text-lg italic text-white/70">VS</span> KIA 타이거즈
                        </h3>
                        <div className="space-y-1 text-sm text-[#d8f0de]">
                            <p>📅 3월 29일 (금) 14:30</p>
                            <p>💺 1루 응원지정석 104블록</p>
                        </div>
                    </div>
                    <button className="w-full mt-6 bg-white text-[#4a7c59] py-3 rounded-lg font-bold hover:bg-stone-100 transition-colors">
                        모바일 티켓 열기
                    </button>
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
        </div>
    );



    return (
        <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
            <header className="bg-[#faf6f0] border-b border-stone-200 shadow-sm sticky top-0 z-50">
                <div className="flex justify-between items-center w-full px-6 max-w-7xl mx-auto">
                    <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate("/")}>
                        <img src={logo} alt="HIT3 Logo" className="w-20 h-20 object-contain group-hover:scale-105 transition-transform" />
                        <div className="text-2xl font-bold font-headline uppercase tracking-tight text-[#4a7c59] group-hover:text-[#3a6346] transition-colors">
                            HIT3
                        </div>
                    </div>

                    <nav className="md:flex items-center space-x-8">
                        <NavLink label="Schedule" />
                        <NavLink label="Tickets" active />
                        <NavLink label="Venues" />
                    </nav>

                    <div className="flex items-center gap-4">
                        <button className="hidden lg:flex items-center text-stone-600 font-medium hover:text-primary transition-colors">
                            마이페이지
                        </button>
                        <button onClick={() => navigate("/login")}
                            className="bg-[#4a7c59] text-white px-6 py-2.5 rounded-lg font-bold hover:opacity-80 transition-opacity uppercase tracking-wide text-sm">
                            로그인
                        </button>
                    </div>
                </div>
            </header>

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

                            <div className="bg-white p-2 rounded-xl shadow-2xl flex flex-col md:flex-row items-stretch gap-2 max-w-2xl">
                                <div className="flex-1 flex items-center px-4 py-3 gap-3 bg-stone-100 rounded-lg border border-outline-variant/30">
                                    <span className="material-symbols-outlined text-stone-400">search</span>
                                    {/* 🌟 수정 포인트: input 태그 셀프 클로징 방식으로 변경 */}
                                    <input
                                        className="bg-transparent border-none focus:ring-0 w-full text-on-surface"
                                        placeholder="팀, 날짜, 경기장 등..."
                                        type="text"
                                    />
                                </div>
                                <button className="bg-[#4a7c59] text-white px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-all uppercase tracking-wide">
                                    Find Tickets
                                </button>
                            </div>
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
                        <button className="text-[#4a7c59] font-bold flex items-center gap-1 hover:underline uppercase tracking-wide text-sm">
                            View Full Schedule<Icons.arrowRight />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        {/* Main Featured Matches */}
                        <div className="md:col-span-8 bg-[#f0ece4] rounded-xl p-8 flex flex-col justify-between relative overflow-hidden group shadow-sm border border-stone-200">
                            <div className="relative z-10">
                                <div className="bg-[#c4a66a] text-white px-4 py-1.5 rounded-full text-xs font-bold inline-block mb-6 uppercase tracking-wider">
                                    오늘의 경기
                                </div>

                                <div className="flex flex-col sm:flex-row items-center justify-between gap-12">
                                    <TeamDisplay name="SSG Landers" role="Home" />
                                    <div className="text-center">
                                        <span className="text-4xl font-headline text-stone-500 italic uppercase font-bold">VS</span>
                                        <div className="mt-4 px-4 py-1 bg-white/50 rounded-full font-bold text-[#4a7c59] text-sm uppercase tracking-wide">
                                            March 29th, 02:30PM
                                        </div>
                                    </div>
                                    <TeamDisplay name="KIA Tigers" role="Away" />
                                </div>
                            </div>

                            <div className="mt-12 flex justify-between items-center relative z-10">
                                <p className="text-m text-stone-500 max-w-xs font-semibold">경기장 : 인천 SSG 랜더스필드</p>
                                <button className="bg-[#4a7c59] text-white px-8 py-3 rounded-lg font-bold shadow-lg hover:translate-y-[-2px] transition-transform uppercase tracking-wide">
                                    예매하기
                                </button>
                            </div>
                        </div>

                        <MyTicketCard />

                        {/* Side Match Cards */}
                        <MatchSideCard date="Wednesday, April 1" team1="키움 히어로즈" team2="SSG 랜더스" logo1={Hlogo} logo2={Llogo} role1="Away" role2="Home" venue="인천 SSG 랜더스필드" />
                        <MatchSideCard date="Thursday, April 2" team1="키움 히어로즈" team2="SSG 랜더스" logo1={Hlogo} logo2={Llogo} role1="Away" role2="Home" venue="인천 SSG 랜더스필드" />
                        <MatchSideCard date="Friday, April 3" team1="SSG 랜더스" team2="롯데 자이언츠" logo1={Llogo} logo2={Glogo} role1="Away" role2="Home" venue="부산 사직야구장" />

                    </div>
                </section>
            </main>

            <div className="flex justify-center mt-12 mb-8 font-bold w-full">Paging 넣을 자리</div>

            <footer className="bg-slate-100 px-8 py-6 text-sm flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                    <a href="#" className="hover:text-gray-700">[회사소개]</a>
                    <a href="#" className="hover:text-gray-700">[이용약관]</a>
                    <a href="#" className="hover:text-gray-700">[개인정보 처리방침]</a>
                    <a href="#" className="hover:text-gray-700">[고객센터]</a>
                </div>
                <p className="text-slate-500">Copyright ©2026 KD Reservation All rights reserved.</p>
            </footer>
        </div>
    );
};

export default MainPage;