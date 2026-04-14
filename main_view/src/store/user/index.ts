import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { User } from "../login/types";
import type { UserDetail, UserSearchParams, UserState } from "./types";
import { pageResponseInit, type PageResponse } from "../dto/PageResponse";

// 1. 초기값 설정
const initialFilters: UserSearchParams = {
    keyword: null,
    options: null,
    provider: null,
    status : '',
    page: 1,
    size: 10
};

const initialState: UserState = {
    users: [],
    loading: false,
    error: null,
    // currentPage: 1,
    // totalPages: 0,
    // totalElements: 0,
    // pageSize: 10,
    filters: initialFilters,
    isEditing: false,
    // 페이징 관련 상태 추가
    // pageNumberList : [],
    // prev : false,
    // next : false,
    // prevPage : 0,
    // nextPage : 0,
    // lastPageNumber : 0,
    userDetail : null,

    pageResponse: pageResponseInit
};


// 4. 액션 포함 전체 타입 정의
interface UserStateWithActions extends UserState {
    setUsers: (users: User[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;

    //페이징 액션
    // setCurrentPage: (page:number) => void;
    // setTotalPages: (totalPages:number) => void;
    // setTotalElements: (totalElements:number) => void; 

    //필터 액션
    setFilters: (filters:UserSearchParams) => void;
    resetFilters : () => void;

    updateFilters: (key: keyof UserSearchParams, value: UserSearchParams[keyof UserSearchParams]) => void;

    //상세 정보 액션
    setIsEditing : (isEditing : boolean) => void;
    reset : () =>  void;

    //페이징 액션 추가
    // setPageNumberList : (list : number[]) => void;
    // setPrev : (prev : boolean) => void;
    // setNext : (next : boolean) => void;
    // setPrevPage : (page : number) => void;
    // setNextPage : (page : number) => void;
    // setLastPageNumber : (page : number) => void;

    setUserDetail: (userDetail: UserDetail | null) => void;

    setPageResponse: (pageResponse: PageResponse) => void;
}

//5. 스토어 생성
export const useUserStore = create<UserStateWithActions>()(
    devtools(
        (set) => ({
            ...initialState,

            //데이터 액션
            setUsers: (users) => set({users}),
            setLoading : (loading) =>set({loading}),
            setError:(error) => set({error}),

            //페이징 액션
            // setCurrentPage: (currentPage) => set({currentPage}),
            // setTotalPages: (totalPages) => set({totalPages}),
            // setTotalElements: (totalElements) => set({totalElements}),

            //필터 액션
            setFilters:(newFilters) => set((state) => ({filters: {...state.filters, ...newFilters}})),
            resetFilters: () => set({filters: initialFilters}),
            updateFilters: (key, value) => set((state) => ({
                filters: {...state.filters, [key]: value === '' || value == null ? null : value }
            })),
            //상세 & 초기화
            setIsEditing:(isEditing) => set({ isEditing }),
            reset: () => set(initialState),

            //페이징 상태 업데이트
            // setPageNumberList:(pageNumberList) =>set({pageNumberList}),
            // setPrev : (prev) => set({prev}),
            // setNext : (next) => set({next}),
            // setPrevPage : (prevPage) => set({prevPage}),
            // setNextPage : (nextPage) => set({nextPage}),
            // setLastPageNumber : (lastPageNumber) => set({lastPageNumber}),

            setUserDetail : (userDetail) => set({userDetail}),

            // 페이징
            setPageResponse: (pageResponse) => set({ pageResponse })
        }),
        {name:"UserStore"}
    )
);

