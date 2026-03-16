// main_view/src/pages/admin/team/EditPage.jsx

import { useNavigate, useParams } from "react-router-dom";
import { updateTeam } from "../../../apis/team";
import { TeamForm } from "../../../components/team/form";
import { teamActions, teamSelectors } from "../../../store";
import { useEffect } from "react";

const EditPage = () => {
    const { teamId } = useParams();
    const navigate = useNavigate();
    const loading = teamSelectors.useLoading();
    const team = teamSelectors.useTeamById(teamId);
    const teams = teamSelectors.useTeams();
    useEffect(() => {
        if (teams == null || teams.length === 0) {
            teamActions.fetchTeams();
        }

        const interval = setInterval(() => {
            teamActions.fetchTeams();
        }, 30000);

        return () => clearInterval(interval);
    }, [teamId, teams]);

    console.log("EditPage - team:", team);
    const handleSubmit = async (data) => {
        await updateTeam(teamId, data);
        navigate(`/admin/teams/${teamId}`);
    };

    const handleCancel = () => {
        navigate(`/admin/teams/${teamId}`);
    };

    return (
        <TeamForm
            mode="edit"
            initialData={team}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            loading={loading}
        />
    );
};

export default EditPage;
