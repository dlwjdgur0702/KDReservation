// main_view/src/pages/admin/stadium/AddPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { stadiumActions } from "../../../store";
import StadiumForm from "../../../components/team/form/StadiumForm";

//팀 관리 페이지에 있는 구장 추가 페이지
const AddPage = () => {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            await stadiumActions.create(data);
            navigate("/admin/teams");
        } catch (err) {
            // 에러는 BaseForm에서 처리
            throw err;
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        navigate("/admin/teams");
    };

    return (
        <StadiumForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isSubmitting}
        />
    );
};

export default AddPage;
