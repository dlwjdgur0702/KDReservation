import type { PageResponse } from "../dto/PageResponse";
import type { User } from "../login/types";

export interface UserSearchParams {
    keyword: string | null;
    provider?: string | null;
    status: 'ACTIVE' | 'WITHDRAWN' | 'DORMANT' | '' | null;
    createdAfter?: string;
    createdBefore?: string;
    page: number;
    size: number;
}

//회원관리 상세조회용
export interface UserDetail {
    id : number;
    email : string;
    name : string;
    phone : string;
    provider : string;
    status :  'ACTIVE' | 'WITHDRAWN' | 'DORMANT' | '' | null;
    createdAt : string;
}

export interface UserState {
    //데이터
    users: User[];
    loading: boolean;
    error: string | null;
    //페이징 상태
    // currentPage: number;
    // totalPages: number;
    // totalElements: number;
    // pageSize: number;
    //검색 필터 상태
    filters: UserSearchParams;
    isEditing: boolean;
    userDetail: UserDetail | null;

    //페이징 상태
    // pageNumberList : number[];
    // prev : boolean;
    // next : boolean;
    // prevPage : number;
    // nextPage : number;
    // lastPageNumber : number;

    // 페이징
    pageResponse?: PageResponse;

}

// 특정 회원에게 
export const SET_EMAIL_LOADING = "SET_EMAIL_LOADING";
export const SET_EMAIL_ERROR = "SET_EMAIL_ERROR";
