// main_view/src/pages/admin/team/AddPage.jsx

import { useNavigate } from "react-router-dom";
import { TeamForm } from "../../../components/team/form";
import { teamActions } from "../../../store";

const AddPage = () => {
    const navigate = useNavigate();
    const initialData = {
        name: "",
        description: "",
        foundationDate: "",
    };
    const loading = false;

    const handleSubmit = async (data) => {
        console.log("handleSubmit 호출됨:", data);
        try {
            await teamActions.create(data);
            navigate("/admin/teams");
        } catch (err) {
            console.error("handleSubmit 에러:", err);
            throw err;
        }
    };

    const handleCancel = () => {
        navigate("/admin/teams");
    };

    return (
        <TeamForm
            mode="create"
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={loading}
        />
    );
};

export default AddPage;
