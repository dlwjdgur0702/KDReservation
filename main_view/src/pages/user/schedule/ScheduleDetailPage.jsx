// src/pages/user/schedule/ScheduleDetailPage.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useScheduleStore, seatSectionActions } from "@/store";
import MatchHeader from "@/components/users/schedule/MatchHeader";
import SeatSectionList from "@/components/users/schedule/SeatSectionList";
import ReservationInfo from "@/components/users/schedule/ReservationInfo";
import ScheduleTabMenu from "@/components/users/schedule/ScheduleTabMenu";
import Calendar from "@/components/users/schedule/calendar/Calendar";
import { MatchDetail, PlayerLineup, StadiumInfo, TransportInfo } from "@/components/users/schedule/menus";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { ErrorState } from "@/components/common/ErrorState";
import logo from "@/assets/headerlogo333.png";

// Tab icons as SVG components
const TrophyIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const UsersIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const ArmchairIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v4a2 2 0 002 2h12a2 2 0 002-2v-4M4 16V6a2 2 0 012-2h12a2 2 0 012 2v10M8 8h8M8 8v4m0-4h8m-8 4v4m0-4h8" />
    </svg>
);

const MapPinIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const NavigationIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
);

const ScheduleDetailPage = () => {
    const { scheduleId } = useParams();
    const navigate = useNavigate();

    // Tab state
    const [activeTab, setActiveTab] = useState('match');

    // Schedule store 사용 (기존 store 재활용)
    const {
        currentSchedule: schedule,
        detailLoading: scheduleLoading,
        detailError: scheduleError,
        fetchSchedule,
    } = useScheduleStore();

    // Define tabs configuration
    const tabs = [
        { id: 'match', label: '경기정보', icon: TrophyIcon, component: MatchDetail },
        { id: 'lineup', label: '선수라인업', icon: UsersIcon, component: PlayerLineup },
        { id: 'seats', label: '좌석섹션', icon: ArmchairIcon, component: SeatSectionList },
        { id: 'stadium', label: '구장정보', icon: MapPinIcon, component: StadiumInfo },
        { id: 'transport', label: '오시는길', icon: NavigationIcon, component: TransportInfo },
    ];

    const ActiveTabComponent = tabs.find(t => t.id === activeTab)?.component;

    // Schedule 데이터 조회
    useEffect(() => {
        if (scheduleId) {
            fetchSchedule(scheduleId);
        }
    }, [scheduleId, fetchSchedule]);

    // Seat Section 데이터 조회
    useEffect(() => {
        if (schedule?.match?.stadium?.id) {
            seatSectionActions.fetchByStadium(schedule.match.stadium.id);
        }
    }, [schedule?.match?.stadium?.id]);

    // NavLink 컴포넌트
    const NavLink = ({ label, active }) => (
        <a
            href="#"
            className={`${active ? 'text-[#4a7c59] font-bold border-b-2 border-[#4a7c59]' : 'text-stone-600 font-medium'
                } pb-1 hover:text-[#4a7c59] transition-colors`}
        >
            {label}
        </a>
    );

    // 로딩 상태
    if (scheduleLoading) {
        return (
            <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
                
                <LoadingSpinner message="경기 정보를 불러오는 중..." />
            </div>
        );
    }

    // 에러 상태
    if (scheduleError) {
        return (
            <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
                
                <div className="min-h-screen flex items-center justify-center p-6">
                    <ErrorState
                        error={scheduleError}
                        onRetry={() => navigate("/")}
                        retryText="홈으로 이동"
                    />
                </div>
                
            </div>
        );
    }

    // 데이터 없음
    if (!schedule) {
        return (
            <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
                
                <div className="min-h-screen flex items-center justify-center p-6">
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                        <p className="text-stone-600">경기 정보를 찾을 수 없습니다.</p>
                        <button
                            onClick={() => navigate("/")}
                            className="mt-4 bg-[#4a7c59] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#3a6346] transition-colors"
                        >
                            홈으로 이동
                        </button>
                    </div>
                </div>
                
            </div>
        );
    }

    // 좌석 선택 핸들러
    const handleSelectSeat = () => {
        navigate(`/seat-selection/${scheduleId}`);
    };

    const handleSectionSelect = (section) => {
        navigate(`/seat-selection/${scheduleId}?section=${section.id}`);
    };

    // Header 컴포넌트
    const Header = () => (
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
                    <button onClick={() => navigate("/my")}
                        className="hidden lg:flex items-center text-stone-600 font-medium hover:text-primary transition-colors">
                        마이페이지
                    </button>
                    <button onClick={() => navigate("/login")}
                        className="bg-[#4a7c59] text-white px-6 py-2.5 rounded-lg font-bold hover:opacity-80 transition-opacity uppercase tracking-wide text-sm">
                        로그인
                    </button>
                </div>
            </div>
        </header>
    );

    // Footer 컴포넌트
    const Footer = () => (
        <footer className="bg-slate-100 px-8 py-6 text-sm flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
                <a href="#" className="hover:text-gray-700">[회사소개]</a>
                <a href="#" className="hover:text-gray-700">[이용약관]</a>
                <a href="#" className="hover:text-gray-700">[개인정보 처리방침]</a>
                <a href="#" className="hover:text-gray-700">[고객센터]</a>
            </div>
            <p className="text-slate-500">Copyright ©2026 KD Reservation All rights reserved.</p>
        </footer>
    );

    return (
        <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen flex flex-col">
            

            <main className="flex-1">
                {/* Match Header */}
                <MatchHeader
                    homeTeam={schedule.match?.homeTeam}
                    awayTeam={schedule.match?.awayTeam}
                    matchDate={schedule.matchDate}
                />

                {/* Tab Menu */}
                <ScheduleTabMenu
                    tabs={tabs}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Tab Content Area - Dynamic */}
                    <div className="lg:col-span-2">
                        <div className="animate-in fade-in duration-300">
                            {activeTab === 'seats' ? (
                                <SeatSectionList onSectionSelect={handleSectionSelect} />
                            ) : ActiveTabComponent && (
                                <ActiveTabComponent schedule={schedule} />
                            )}
                        </div>
                    </div>

                    {/* Right: Calendar + Reservation Info */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Calendar Section */}
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                            <Calendar embedded />
                        </div>

                        {/* Reservation Info */}
                        <ReservationInfo
                            schedule={schedule}
                            onSelectSeat={handleSelectSeat}
                        />
                    </div>
                </div>
            </main>

            
        </div>
    );
};

export default ScheduleDetailPage;
