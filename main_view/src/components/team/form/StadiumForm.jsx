import { useState } from "react";
import BaseForm from "@/components/common/BaseForm";
import BackButton from "../../common/button/BackButton";
import { MediumHeader } from "../../common";

//팀 관리 페이지에서 구장 추가를 나왔을 때의 구장 추가 폼
const StadiumForm = ({ onSubmit, onCancel, isLoading }) => {
    // 1. 홈구장 여부를 관리할 로컬 상태 추가
    const [isHomeStadium, setIsHomeStadium] = useState(false);

    // 2. 기본 필드 구성 (이름, 주소, 홈구장 여부)
    const baseFields = [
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
            name: "isHome",
            label: "우리 팀 홈구장으로 등록",
            type: "checkbox", // 👈 기존 'text'에서 'checkbox'로 변경!
            onChange: (e) => setIsHomeStadium(e.target.checked),
            // 체크박스 옆에 간단한 설명을 붙여주면 더 좋아.
            description: "홈구장으로 등록하면 좌석 배치도 설정이 가능해집니다."
        },
    ];

    // 3. 필드 구성 (전체)
    const fields = [
        ...baseFields,
        {
            name: "totalSeats",
            label: "좌석 수",
            type: "number",
            required: true,
            placeholder: isHomeStadium ? "홈구장은 좌석이 자동 계산됩니다" : "좌석 수를 입력하세요",
            disabled: isHomeStadium, // 👈 홈구장 체크 시 비활성화
            validation: {
                required: !isHomeStadium && "필수 항목입니다",
                min: { value: 1, message: "1 이상의 값을 입력하세요" },
            },
        },
    ];

    // 4. 전송 시 데이터 가공
    const handleFormSubmit = (data) => {
        const submissionData = {
            ...data,
            // 홈구장이면 0으로 세팅 (나중에 Seat 기반 자동 계산)
            totalSeats: isHomeStadium ? 0 : data.totalSeats,
            isHome: isHomeStadium
        };
        onSubmit(submissionData);
    };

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

            {/* 안내 문구 추가 (선택 사항) */}
            {isHomeStadium && (
                <p className="mb-4 text-sm text-blue-400">
                    * 홈구장은 등록 후 '구역/좌석 설정'에서 좌석을 생성하면 수용 인원이 자동 계산됩니다.
                </p>
            )}

            <BaseForm
                fields={fields}
                onSubmit={handleFormSubmit}
                onCancel={onCancel}
                isLoading={isLoading}
                submitText="생성"
                cancelText="취소"
            />
        </div>
    );
};

export default StadiumForm;