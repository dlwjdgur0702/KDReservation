import type { User } from "../login/types";

export interface UserSearchParams {
    keyword: string | null;
    options: 'NAME' | 'EMAIL' | 'PHONE' | null;
    provider?: string | null;
    status: 'ACTIVE' | 'WITHDRAWN' | 'DORMANT' | '' | null;
    page: number;
    size: number;
}

export interface UserState {
    //데이터
    users: User[];
    loading: boolean;
    error: string | null;
    //페이징 상태
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    //검색 필터 상태
    filters: UserSearchParams;
    isEditing: boolean;

    //페이징 상태
    pageNumberList : number[];
    prev : boolean;
    next : boolean;
    prevPage : number;
    nextPage : number;
    lastPageNumber : number;

}
