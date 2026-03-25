// main_view/src/components/team/form/TeamForm.jsx

import { BaseForm } from "@/components/common";

import BackButton from "../../common/button/BackButton";
import { MediumHeader } from "../../common";

const TeamForm = ({
    mode = "create",
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
}) => {
    const isCreateMode = mode === "create";

    const fields = [
        {
            name: "name",
            label: "팀 이름",
            type: "text",
            required: true,
            validation: {
                required: "팀 이름을 입력해주세요",
                minLength: {
                    value: 2,
                    message: "팀 이름은 2자 이상 입력해주세요",
                },
                maxLength: {
                    value: 50,
                    message: "팀 이름은 50자 이하로 입력해주세요",
                },
            },
        },
        {
            name: "foundationDate",
            label: "팀 설립일",
            type: "date",
            required: true,
            validation: {
                required: "설립일을 선택해주세요",
                validate: (value) => {
                    if (!value) return true;
                    const date = new Date(value);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return date <= today || "미래 날짜는 선택할 수 없습니다";
                },
            },
        },
        {
            name: "isMyTeam",
            label: "마이팀으로 설정",
            type: "checkbox",
            description: "이 시스템을 사용하는 구단(우리 팀)으로 지정합니다.",
        },
    ];

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
            <div className="mb-8">
                <BackButton onClick={onCancel} />
                <MediumHeader
                    icon="team"
                    title={isCreateMode ? "새 팀 추가" : "팀 수정"}
                    summary={
                        isCreateMode
                            ? "팀 정보를 입력하세요"
                            : "팀 정보를 수정하세요"
                    }
                />
            </div>

            <BaseForm
                fields={fields}
                initialData={initialData}
                onSubmit={onSubmit}
                onCancel={onCancel}
                isLoading={isLoading}
                submitText={isCreateMode ? "팀 추가" : "저장"}
            />
        </div>
    );
};

export default TeamForm;
