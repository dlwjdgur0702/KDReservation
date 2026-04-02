// main_view/src/pages/admin/team/EditPage.jsx

import { useNavigate, useParams } from "react-router-dom";
import { updateTeam } from "../../../apis/team";
import { TeamForm } from "@/components";
import { teamActions, teamSelectors } from "../../../store";
import { useEffect } from "react";

const EditPage = () => {
    const { teamId } = useParams();
    const navigate = useNavigate();
    const loading = teamSelectors.useLoading();
    const team = teamSelectors.useTeamById(teamId);

    useEffect(() => {
        // console.log("EditPage fetchTeamById called with teamId:", teamId, "type:", typeof teamId);
        teamActions.fetchTeamById(teamId);
    }, [teamId]);

    // console.log("EditPage render - teamId:", teamId, "team:", team, "loading:", loading);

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
