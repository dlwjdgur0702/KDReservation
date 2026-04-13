

export interface PageResponse {
    pageNumberList: number[];
    pageRequestDTO: PageRequestDTO;
    prev: boolean;
    next: boolean;
    totalCount: number;
    prevPage: number;
    nextPage: number;
    totalPage: number;
    current: number;
    lastPageNumber: number;
}

export interface PageRequestDTO {
    page: number;
    size: number;
}

export const pageResponseInit = {
    pageNumberList: [],
    pageRequestDTO: {
        page: 1,
        size: 10
    },
    prev: false,
    next: false,
    totalCount: 0,
    prevPage: 0,
    nextPage: 0,
    totalPage: 0,
    current: 0,
    lastPageNumber: 0
}