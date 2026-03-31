// src/pages/admin/stadium/StadiumDetailPage.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { stadiumActions } from "../../../store/stadium/actions";
import StadiumInfoGrid from "../../../components/admins/stadium/detail/StadiumInfoGrid";
import StadiumSectionList from "../../../components/admins/stadium/detail/StadiumSectionList";
import StadiumDropdown from "../../../components/admins/stadium/detail/StadiumDropdown";
import { AdminContentHeader } from "../../../components/common/header";
import {
    seatSectionActions,
    seatSectionSelectors,
    stadiumSelectors,
} from "../../../store";

const StadiumDetailPage = () => {
    const navigate = useNavigate();

    // stadium
    const currentStadium = stadiumSelectors.useCurrentStadium();
    const stadiumLoading = stadiumSelectors.useLoading();
    const stadiumError = stadiumSelectors.useError();
    const stadiums = stadiumSelectors.useStadiums();

    // section
    const sections = seatSectionSelectors.useSections();
    const sectionLoading = seatSectionSelectors.useLoading();
    const sectionError = seatSectionSelectors.useError();

    // 공통 에러처리
    const loading = stadiumLoading || sectionLoading;
    const error = stadiumError || sectionError;

    // stadiumId가 있을 때 데이터 로드
    useEffect(() => {
        stadiumActions.fetchMyTeamStadiums().then(() => {
            stadiumActions.fetchMyTeamDefaultStadium().then((data) => {
                if (data.id != null || sections.length == 0) {
                    seatSectionActions.fetchByStadium(data.id)
                }
            })
        });
    }, []);

    if (loading && !currentStadium)
        return <div className="p-8 text-center text-gray-400">로딩 중...</div>;

    if (!currentStadium)
        return (
            <div className="p-8 text-center text-red-400">
                등록된 홈구장 정보가 없습니다.
            </div>
        );

    const handleAddSection = () => {
        const currentId = currentStadium?.id;
        if (!currentId) {
            alert("구장 정보를 불러오는 중입니다. 잠시만 기다려주세요.");
            return;
        }
        navigate(`/admin/stadiums/${currentId}/section/add`);
    };

    return (
        <div className="p-8 min-h-screen text-white">
            <AdminContentHeader
                title="구장"
                summery="구장의 상세 정보와 구역별 설정을 관리합니다."
                buttonName="구역 추가"
                onClick={handleAddSection}
                dropdownComponent={
                    <StadiumDropdown
                        currentStadium={currentStadium}
                        stadiums={stadiums}
                        stadiumId={currentStadium.id}
                    />
                }
            />

            <div className="mt-10">
                <StadiumInfoGrid stadium={currentStadium} />
                <StadiumSectionList sections={sections} />
            </div>
        </div>
    );
};

export default StadiumDetailPage;
