import { useEffect, useState } from 'react';
import {
    TeamInfoCard,
    ReservationCountCard,
    RevenueCard,
    MatchScheduleCard,
    ServerStatusCard
} from '@/components/admins/dashboard';
import { healthSelectors } from '@/store/health-monitoring/selectors';
import { healthActions } from '@/store/health-monitoring/action';

const DashboardPage = () => {
    const [searchQuery, setSearchQuery] = useState('');

    // HEALTH CHECK STATES
    const health = healthSelectors.useHealth();
    const healthLoading = healthSelectors.useLoading();
    const healthError = healthSelectors.useError();

    useEffect(() => {
        healthActions.getHealthData()
    }, [])

    // Mock team data
    const teamData = {
        teamName: 'KD FC',
        stadiumName: 'KD Championship Stadium',
        logoUrl: null,
        teamColor: '#00D4AA'
    };

    // Mock stats data
    const [stats] = useState({
        reservationCount: 1247,
        previousReservationCount: 1089,
        revenue: 86500000,
        previousRevenue: 72000000
    });

    // Mock matches data
    const [upcomingMatches] = useState([
        {
            id: 1,
            matchDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'SCHEDULED',
            homeTeam: { name: 'KD FC', logo: { storedName: null } },
            awayTeam: { name: 'Seoul United', logo: { storedName: null } },
            stadium: { name: 'KD Championship Stadium' }
        },
        {
            id: 2,
            matchDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'SCHEDULED',
            homeTeam: { name: 'KD FC', logo: { storedName: null } },
            awayTeam: { name: 'Busan Warriors', logo: { storedName: null } },
            stadium: { name: 'KD Championship Stadium' }
        },
        {
            id: 3,
            matchDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'SCHEDULED',
            homeTeam: { name: 'Incheon City', logo: { storedName: null } },
            awayTeam: { name: 'KD FC', logo: { storedName: null } },
            stadium: { name: 'Incheon Football Arena' }
        }
    ]);
    console.log(health)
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
                            teamName={teamData.teamName}
                            stadiumName={teamData.stadiumName}
                            logoUrl={teamData.logoUrl}
                            teamColor={teamData.teamColor}
                        />
                    </div>

                    {/* Reservation Count Card (span 3) */}
                    <div className="lg:col-span-3 h-[180px]">
                        <ReservationCountCard
                            count={stats.reservationCount}
                            previousCount={stats.previousReservationCount}
                        />
                    </div>

                    {/* Revenue Card (span 4) */}
                    <div className="lg:col-span-4 h-[180px]">
                        <RevenueCard
                            revenue={stats.revenue}
                            previousRevenue={stats.previousRevenue}
                        />
                    </div>
                </div>

                {/* Bottom row: Match Schedule, Server Status */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Match Schedule Card - wider (span 8) */}
                    <div className="lg:col-span-8">
                        <MatchScheduleCard matches={upcomingMatches} />
                    </div>

                    {/* Server Status Card (span 4) */}
                    <div className="lg:col-span-4">
                        <ServerStatusCard />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
