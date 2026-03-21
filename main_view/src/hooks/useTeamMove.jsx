import { useState } from "react";
import {
    createSearchParams,
    useNavigate,
    useSearchParams,
} from "react-router-dom";

const getNum = (param, defaultValue) => {
    if (!param) {
        return defaultValue;
    }

    return parseInt(param);
};

const useTeamMove = () => {
    const navigate = useNavigate();

    const [queryParams] = useSearchParams();
    const [refresh, setRefresh] = useState(false);

    const page = getNum(queryParams.get("page"), 1);
    const size = getNum(queryParams.get("size"), 10);

    const queryDefault = createSearchParams({ page, size }).toString();

    const moveToList = (pageParam) => {
        let queryStr = "";

        if (pageParam) {
            const page = getNum(pageParam.page, 1);
            const size = getNum(pageParam.size, 10);

            queryStr = createSearchParams({ page, size }).toString();
        } else {
            queryStr = queryDefault;
        }

        setRefresh(!refresh);

        navigate({
            pathname: "../teams",
            search: queryStr,
        });
    };

    const moveToAdd = () => {
        navigate({ pathname: "../teams/add" });
    };

    const moveToModify = (num) => {
        navigate({
            pathname: `../teams/${num}/edit`,
            search: queryDefault,
        });
    };

    const moveToRead = (num) => {
        navigate({
            pathname: `../teams/${num}`,
            search: queryDefault,
        });
    };

    return {
        moveToAdd,
        moveToList,
        moveToModify,
        moveToRead,
        page,
        size,
        refresh,
    };
};

export default useTeamMove;
