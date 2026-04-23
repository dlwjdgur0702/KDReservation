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
import logo from "@/assets/Headerlogo333.png";
import Icons from "@/components/common/Icons";
import { loginSelectors, scheduleActions } from "../../../store";
import { verifyPhoneNumber } from "@/apis/user";
import { IdentityService } from "@/services/portone/IdentityService";
import { requestIdentifyVerication } from "@/apis/portone";


const ScheduleDetailPage = () => {
    const { scheduleId } = useParams();
    const navigate = useNavigate();

    // Login Selecters
    const isAuthenticated = loginSelectors.useIsAuthenticated();
    const phoneVerified = loginSelectors.usePhoneVerified();

    // Tab state
    const [activeTab, setActiveTab] = useState('match');

    // Schedule store 사용 (기존 store 재활용)
    const {
        currentSchedule: schedule,
        loading,
        error,
    } = useScheduleStore();

    // Define tabs configuration
    const tabs = [
        { id: 'match', label: '경기정보', icon: Icons.trophy, component: MatchDetail },
        { id: 'lineup', label: '선수라인업', icon: Icons.usersGroup, component: PlayerLineup },
        { id: 'seats', label: '좌석섹션', icon: Icons.armchair, component: SeatSectionList },
        { id: 'stadium', label: '구장정보', icon: Icons.mapPinFilled, component: StadiumInfo },
        { id: 'transport', label: '오시는길', icon: Icons.navigation, component: TransportInfo },
    ];

    const ActiveTabComponent = tabs.find(t => t.id === activeTab)?.component;

    // Schedule 데이터 조회
    useEffect(() => {
        window.scrollTo({top: 0});
        if (scheduleId) {
            scheduleActions.fetchScheduleDetail(scheduleId)
        }
    }, [scheduleId]);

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
    if (loading) {
        return (
            <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
                
                <LoadingSpinner message="경기 정보를 불러오는 중..." />
            </div>
        );
    }

    // 에러 상태
    if (error) {
        return (
            <div className="bg-background text-on-surface font-body selection:text-on-primary-container min-h-screen">
                <div className="min-h-screen flex items-center justify-center p-6">
                    <ErrorState
                        error={error}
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
        // if (!isAuthenticated) {
        //     alert("로그인이 필요합니다.");
        //     navigate("/login");
        //     return;
        // }

        // if (!phoneVerified) {
        //     // alert("휴대폰 인증이 필요합니다. 하지만 구현이 안되어 있죠?")
        //     requestIdentifyVerication().then((res) => {
        //         const vId = res.identityVerificationId;
        //         verifyPhoneNumber(vId).then(() => {
        //             navigate(`/seat-selection/${scheduleId}`);
        //         })
        //     })
        // } else {
        //     navigate(`/seat-selection/${scheduleId}`);
        // }
    };

    const handleSectionSelect = (section) => {
        navigate(`/seat-selection/${scheduleId}?section=${section.id}`);
    };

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
