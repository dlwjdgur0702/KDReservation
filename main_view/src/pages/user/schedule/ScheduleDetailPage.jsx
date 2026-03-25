// src/pages/user/schedule/ScheduleDetailPage.jsx
import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useScheduleStore, seatSectionActions } from "@/store";
import MatchHeader from "@/components/users/schedule/MatchHeader";
import SeatSectionList from "@/components/users/schedule/SeatSectionList";
import ReservationInfo from "@/components/users/schedule/ReservationInfo";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { ErrorState } from "@/components/common/ErrorState";
import logo from "@/assets/headerlogo333.png";

const ScheduleDetailPage = () => {
    const { scheduleId } = useParams();
    const navigate = useNavigate();

    // Schedule store 사용 (기존 store 재활용)
    const {
        currentSchedule: schedule,
        detailLoading: scheduleLoading,
        detailError: scheduleError,
        fetchSchedule,
    } = useScheduleStore();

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
                <Header />
                <LoadingSpinner message="경기 정보를 불러오는 중..." />
            </div>
        );
    }

    // 에러 상태
    if (scheduleError) {
        return (
            <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
                <Header />
                <div className="min-h-screen flex items-center justify-center p-6">
                    <ErrorState
                        error={scheduleError}
                        onRetry={() => navigate("/")}
                        retryText="홈으로 이동"
                    />
                </div>
                <Footer />
            </div>
        );
    }

    // 데이터 없음
    if (!schedule) {
        return (
            <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
                <Header />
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
                <Footer />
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
            <Header />

            <main className="flex-1">
                {/* Match Header */}
                <MatchHeader
                    homeTeam={schedule.match?.homeTeam}
                    awayTeam={schedule.match?.awayTeam}
                    matchDate={schedule.matchDate}
                />

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Seat Sections */}
                    <div className="lg:col-span-2">
                        <SeatSectionList onSectionSelect={handleSectionSelect} />
                    </div>

                    {/* Right: Reservation Info */}
                    <div className="lg:col-span-1">
                        <ReservationInfo
                            schedule={schedule}
                            onSelectSeat={handleSelectSeat}
                        />
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default ScheduleDetailPage;
