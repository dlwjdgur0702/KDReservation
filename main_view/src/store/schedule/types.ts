import type { PageResponse } from "../dto/PageResponse";
import type { Schedule } from "../dto/Schedule";

/**
 * @param page: 1부터 시작, 백엔드에서 인덱스로 변환.
*/
export interface ScheduleSearchParams {
    keyword?: string;
    title?: string;
    homeTeamId?: number;
    awayTeamId?: number;
    stadiumId?: number;
    createdAfter?: string;
    createdBefore?: string;
    matchDateFrom?: string;
    matchDateTo?: string;
    sort?: string;
    isDesc?: boolean;
    page?: number;
    size?: number;
}

export interface ScheduleState {
    // 데이터
    schedules: Schedule[];
    // 로딩/에러 상태
    loading: boolean;
    error: string | null;
    // 검색 필터 상태
    filters: ScheduleSearchParams;
    // 상세페이지 상태
    currentSchedule: Schedule | null;
    detailLoading: boolean;
    detailError: string | null;
    isEditing: boolean;

    // 페이징
    pageResponse?: PageResponse
}
