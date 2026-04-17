import { useEffect, useState } from 'react';
import {
    TeamInfoCard,
    ReservationCountCard,
    RevenueCard,
    MatchScheduleCard,
    ServerStatusCard
} from '@/components/admins/dashboard';
import { healthSelectors } from '@/store/dash/selectors';
import { healthActions } from '@/store/dash/action';

const DashboardPage = () => {
    const [searchQuery, setSearchQuery] = useState('');

    // HEALTH CHECK STATES
    const health = healthSelectors.useHealth();
    const reservationCount = healthSelectors.useReservationCount();
    const revenue = healthSelectors.useReservationTotalRevenue()
    const schedules = healthSelectors.useUpcomingSchedules()
    const team = healthSelectors.useMyTeam()
    const loading = healthSelectors.useLoading();
    const error = healthSelectors.useError();

    useEffect(() => {
        healthActions.getDashBoardData()
    }, [])

    // Mock team data
    // const teamData = {
    //     teamName: 'KD FC',
    //     stadiumName: 'KD Championship Stadium',
    //     logoUrl: null,
    //     teamColor: '#00D4AA'
    // };
    if (loading) {
        return <div>Loading...</div>;
    }
    // Mock stats data
    // const [stats] = useState({
    //     reservationCount: 1247,
    //     previousReservationCount: 1089,
    //     revenue: 86500000,
    //     previousRevenue: 72000000
    // });

    // Mock matches data
    // const [upcomingMatches] = useState([
    //     {
    //         id: 1,
    //         matchDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    //         status: 'SCHEDULED',
    //         homeTeam: { name: 'KD FC', logo: { storedName: null } },
    //         awayTeam: { name: 'Seoul United', logo: { storedName: null } },
    //         stadium: { name: 'KD Championship Stadium' }
    //     },
    //     {
    //         id: 2,
    //         matchDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    //         status: 'SCHEDULED',
    //         homeTeam: { name: 'KD FC', logo: { storedName: null } },
    //         awayTeam: { name: 'Busan Warriors', logo: { storedName: null } },
    //         stadium: { name: 'KD Championship Stadium' }
    //     },
    //     {
    //         id: 3,
    //         matchDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    //         status: 'SCHEDULED',
    //         homeTeam: { name: 'Incheon City', logo: { storedName: null } },
    //         awayTeam: { name: 'KD FC', logo: { storedName: null } },
    //         stadium: { name: 'Incheon Football Arena' }
    //     }
    // ]);
    console.log(team)
    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Page header */}
            <div className="max-w-[1800px] mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-black text-white tracking-tight mb-2">
                        대시보드
                    </h1>
                    <p className="text-sm text-gray-500">
                        시스템 현황을 한눈에 파악하세요
                    </p>
                </div>

                {/* Top row: Team Info, Reservation Count, Revenue */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 items-stretch">
                    {/* Team Info Card - wider (span 5) */}
                    <div className="lg:col-span-5 h-[180px]">
                        <TeamInfoCard
                            teamName={team.name}
                            stadiumName={team.stadiumTeams[0].stadium.name}
                            logo={team.logo}
                            teamColor={"#00D4AA"}
                        />
                    </div>

                    {/* Reservation Count Card (span 3) */}
                    <div className="lg:col-span-3 h-[180px]">
                        <ReservationCountCard
                            count={reservationCount.thisMonthCount}
                            previousCount={reservationCount.previousCount}
                        />
                    </div>

                    {/* Revenue Card (span 4) */}
                    <div className="lg:col-span-4 h-[180px]">
                        <RevenueCard
                            revenue={revenue.thisMonthRevenue}
                            previousRevenue={revenue.previousCount}
                        />
                    </div>
                </div>

                {/* Bottom row: Match Schedule, Server Status */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Match Schedule Card - wider (span 8) */}
                    <div className="lg:col-span-8">
                        <MatchScheduleCard matches={schedules} />
                    </div>

                    {/* Server Status Card (span 4) */}
                    <div className="lg:col-span-4">
                        <ServerStatusCard servers={health.services} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
