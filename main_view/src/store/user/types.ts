import type { User } from "../login/types";

export interface UserSearchParams {
    keyword: string;
    options: 'NAME' | 'EMAIL' | 'PHONE';
    provider?: string;
    delFlag?: boolean;
    page: number;
    size: number;
}

export interface UserState {
    //데이터
    users: User[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    filters: UserSearchParams;
    isEditing: boolean;
}
