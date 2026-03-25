// main_view/src/components/team/form/StadiumForm.jsx
import BaseForm from "@/components/common/BaseForm";
import BackButton from "../../common/button/BackButton";
import { MediumHeader } from "../../common";

//팀 관리 페이지에서 구장 추가를 나왔을 때의 구장 추가 폼
const StadiumForm = ({ onSubmit, onCancel, isLoading }) => {
    // 기본 필드 구성 (이름, 주소, 좌석 수)
    const fields = [
        {
            name: "name",
            label: "경기장 이름",
            type: "text",
            required: true,
            placeholder: "경기장 이름을 입력하세요",
            validation: { required: "필수 항목입니다" },
        },
        {
            name: "address",
            label: "주소",
            type: "text",
            required: true,
            placeholder: "경기장 주소를 입력하세요",
            validation: { required: "필수 항목입니다" },
        },
        {
            name: "totalSeats",
            label: "좌석 수",
            type: "number",
            required: true,
            placeholder: "좌석 수를 입력하세요",
            validation: { 
                required: "필수 항목입니다",
                min: { value: 1, message: "1 이상의 값을 입력하세요" },
            },
        },
    ];

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
            <div className="mb-8">
                <BackButton onClick={onCancel} />
                <MediumHeader
                    icon="team"
                    title={"새 구장 추가"}
                    summary={"구장 정보를 추가하세요"}
                />
            </div>

            <BaseForm
                fields={fields}
                onSubmit={onSubmit}
                onCancel={onCancel}
                isLoading={isLoading}
                submitText="생성"
                cancelText="취소"
            />
        </div>
    );
};

export default StadiumForm;
