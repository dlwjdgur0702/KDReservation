
import { useNavigate } from "react-router-dom";
import { seatSectionSelectors, seatSectionActions } from "@/store";
import { StadiumSectionSelectionView } from "@/components/common";
import { useEffect } from "react";

const StadiumSectionPage = () => {
    const navigate = useNavigate();
    const sections = seatSectionSelectors.useSections();
    const loading = seatSectionSelectors.useLoading();
    const error = seatSectionSelectors.useError();

    useEffect(() => {
        seatSectionActions.fetchByStadium(9)
    }, [])

    const handleClick = (section) => {
        navigate(`/stadium/viewpoint/${section.id}`);
    };

    // TODO: must create Loading and Error handler

    return (
        <div>
            {/*  구장 이미지  */}
            <StadiumSectionSelectionView sections={sections} onSectionClick={handleClick}/>
        </div>
    );
};

export default StadiumSectionPage;
