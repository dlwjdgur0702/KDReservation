import { useUserStore } from "./index.js"
import {
  getUserList,
  getUserDetail
    // @ts-expect-error - .js file import
} from "../../apis/user.js";


export const userActions = {
    // 회원 목록 조회 (검색 및 페이징)
    fetchUser : async() => {
        const {filters, setLoading, setUsers, setTotalPages, setTotalElements, setCurrentPage, setError} = useUserStore.getState();
    
        setLoading(true);
        try {
            const data = await getUserList(filters);

            setUsers(data.dtoList);
            setTotalPages(data.totalPage);
            setTotalElements(data.totalCount);
            setCurrentPage(data.current);
            setError(null);

        } catch (error:any) {
            setError(error.response?.data?.message || "회원 목록을 불러오는 중 오류가 발생했습니다." );

        } finally {
            setLoading(false);
        }
    },
    
    // 단일 필터 항목 업데이트 (API 호출은 하지 않고 값만 변경)
    updateSearchFilter : (newFilters:any) => {
        const {setFilters} = useUserStore.getState();
        setFilters(newFilters);
        userActions.fetchUser(); //필터 변경 시 자동으로 다시 조회
    },

    // 필터 초기화 및 목록 재조회
    resetFilterAndFetch : () => {
        useUserStore.getState().resetFilters(); //필터, 검색어, 페이지 1로 초기화
        userActions.fetchUser();
    },

    // Keyword Reset up (검색어 업데이트)
    setKeyword : (keyword: string) => {
        const { filters, setFilters } = useUserStore.getState()
        const newFilters = filters
        newFilters.keyword = keyword
        setFilters(newFilters);
    },

    // //   회원 상세 조회
    // fetchUserDetail : async (id: number) => {
    //     const {setLoading, setError, } = useUserStore.getState();

    //     setLoading(true);
    //     try {
    //         const data = await getUserDetail(id);
            
    //         setError(null);
    //     } catch (error:any) {
    //         setError("회원 상세 정보를 불러오지 못했습니다.");
    //     } finally {
    //         setLoading(false);
    //     }
    // },


}