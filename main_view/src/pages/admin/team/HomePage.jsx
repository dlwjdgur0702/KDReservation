// src/components/team/HomePage.jsx
import { useEffect, useState } from "react";
import { teamActions, teamSelectors } from "../../../store";
import {
    TeamHeader,
    TeamList,
    TeamEmptyState,
    TeamCountBadge,
} from "../../../components/team/index";
import { LoadingSpinner, ErrorState } from "../../../components/common";

const POLLING_INTERVAL = 30000; // 30초

const HomePage = () => {
    const teams = teamSelectors.useTeamsWithStadiums();
    const loading = teamSelectors.useLoading();
    const error = teamSelectors.useError();
    const [animating, setAnimating] = useState(false);

    useEffect(() => {
        teamActions.fetchTeamsWithStadiums();

        // 자동 갱신 (polling)
        const interval = setInterval(() => {
            teamActions.fetchTeamsWithStadiums();
        }, POLLING_INTERVAL);

        return () => clearInterval(interval);
    }, []);

    // 애니메이션 상태 관리
    useEffect(() => {
        if (!loading) {
            setTimeout(() => setAnimating(false), 100);
        }
    }, [loading]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="relative z-10 p-6 md:p-10 max-w-7xl mx-auto">
                <TeamHeader />

                {loading && (
                    <LoadingSpinner message="팀 정보를 불러오는 중..." />
                )}
                {error && (
                    <ErrorState
                        error={error}
                        onRetry={teamActions.fetchTeams}
                    />
                )}
                {!loading && !error && teams.length === 0 && <TeamEmptyState />}
                {!loading && !error && teams.length > 0 && (
                    <>
                        <TeamList teams={teams} animating={animating} />
                        <TeamCountBadge count={teams.length} />
                    </>
                )}
            </div>
        </div>
    );
};

export default HomePage;
