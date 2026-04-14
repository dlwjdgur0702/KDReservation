import { useUserStore } from "./index.js";
import { putPageResponseWithoutList } from "@/utils/paginationUtil.js";
import {
    getUserList,
    getUserDetail,
    sendGeneralEmail,
} from "../../apis/user.js";
import type { UserSearchParams } from "./types.js";

export const userActions = {
    // 회원 목록 조회 (검색 및 페이징)
    fetchUser: async (filters: UserSearchParams) => {
        const {
            setLoading,
            setUsers,
            setError,
            // currentPage,
            // setCurrentPage,
            // setTotalPages,
            // setTotalElements,
            // setPageNumberList,
            // setPrev,
            // setNext,
            // setPrevPage,
            // setNextPage,
            // setLastPageNumber,

            // new feature
            setPageResponse,
        } = useUserStore.getState();

        setLoading(true);
        try {
            // const params = [
            //     {
            //         keyword: filters.keyword,
            //         provider: filters.provider,
            //         status: filters.status,
            //         createdAfter: filters.createdAfter,
            //         createdBefore: filters.createdBefore
            //     },
            //     {
            //         page: filters.page,
            //         size: filters.size
            //     }
            // ]
            
            // console.log(params)
            const data = await getUserList(filters);

            setUsers(data.dtoList);
            // setTotalPages(data.totalPage);
            // setTotalElements(data.totalCount);
            // setCurrentPage(data.current);
            setError(null);

            //페이징 데이터를 스토어에 저장
            // setPageNumberList(data.pageNumberList);
            // setPrev(data.prev);
            // setNext(data.next);
            // setPrevPage(data.prevPage);
            // setNextPage(data.nextPage);
            // setLastPageNumber(data.lastPageNumber)

            // new
            setPageResponse(putPageResponseWithoutList(data));
        } catch (error: any) {
            setError(
                error.response?.data?.message ||
                    "회원 목록을 불러오는 중 오류가 발생했습니다.",
            );
        } finally {
            setLoading(false);
        }
    },

    //페이지 번호만 변경하고 데이터 다시 불러오기
    // changePage: (newPage: number) => {
    //     const { pageResponse } = useUserStore.getState();
    //     pageResponse?.current
    //     // setCurrentPage(newPage);
    //     userActions.fetchUser();
    // },

    // 단일 필터 항목 업데이트 (API 호출은 하지 않고 값만 변경)
    // updateSearchFilter: (newFilters: any) => {
    //     const { setFilters } = useUserStore.getState();
    //     setFilters(newFilters);
    //     userActions.fetchUser(); //필터 변경 시 자동으로 다시 조회
    // },

    // 필터 초기화 및 목록 재조회
    // resetFilterAndFetch: () => {
    //     useUserStore.getState().resetFilters(); //필터, 검색어, 페이지 1로 초기화
    //     userActions.fetchUser();
    // },

    // Keyword Reset up (검색어 업데이트)
    // setKeyword: (keyword: string) => {
    //     const { filters, setFilters } = useUserStore.getState();
    //     const newFilters = filters;
    //     newFilters.keyword = keyword;
    //     setFilters(newFilters);
    // },

    // 회원 상세 조회
    fetchUserDetail: async (id: number | string) => {
        const { setLoading, setError, setUserDetail } = useUserStore.getState();

        setLoading(true);
        try {
            const data = await getUserDetail(id);
            setUserDetail(data);

            setError(null);
        } catch (error: any) {
            setError("회원 상세 정보를 불러오지 못했습니다.");
            console.error("회원 상세 조회 에러 : ", error);
        } finally {
            setLoading(false);
        }
    },
    //상세 페이지를 나갈 때 이전 유저 데이터를 지워주는 역할
    clearUserDetail: () => {
        useUserStore.getState().setUserDetail(null);
    },
    //특정 회원에게 메일 보내기
    sendGeneralEmail: async (emailData: {
        to: string;
        subject: string;
        content: string;
    }) => {
        try {
            await sendGeneralEmail(emailData);

            return { success: true };
        } catch (error: any) {
            console.error("이메일 전송 에러 : ", error);

            return {
                success: false,
                error:
                    error.response?.data?.message ||
                    "이메일 발송에 실패했습니다.",
            };
        }
    },
};
