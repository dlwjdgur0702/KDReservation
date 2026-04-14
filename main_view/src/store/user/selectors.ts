import { useUserStore } from ".";

//유저 목록만 골라오기
// export const useUsers = () => useUserStore((state) => state.users);

//로딩 및 에러 상태만 골라오기
// export const useUserLoading = () => useUserStore((state) => state.loading);
// export const useUserError = () => useUserStore((state) => state.error);

// //페이징 관련 정보만 가져오기
// export const useUserPagination = () => useUserStore((state) => ({
//     currentPage : state.currentPage, //store의 currentPage를 반환한다
//     totalPages: state.totalPages,
//     totalElements: state.totalElements,
//     pageSize: state.pageSize
// }));

// //검색 필터 상태만 가져오기
// export const useUserFilters = () => useUserStore((state) => state.filters);

// //상세 정보 상태
// export const useUserIsEditing = () => useUserStore((state) => state.isEditing);


export const userSelectors = {
    useUsers: () => useUserStore((state) => state.users),
    useLoading: () => useUserStore((state) => state.loading),
    useError: () => useUserStore((state) => state.error),

    useFilters: () => useUserStore((state) => state.filters),
    useIsEditing: () => useUserStore((state) => state.isEditing),
    useKeyword: () => useUserStore((state) => state.filters.keyword),

    //          Pagination
    //

    // useCurrentPage: () => useUserStore((state) => state.currentPage),
    // useTotalPages: () => useUserStore((state) => state.totalPages),
    // useTotalElements: () => useUserStore((state) => state.totalElements),
    // useLastPageNumber: () => useUserStore((state) => state.lastPageNumber),

    usePagination: () => useUserStore((state) => state.pageResponse),
}



