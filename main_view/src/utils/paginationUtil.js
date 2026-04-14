

export const putPageResponseWithoutList = (data) => {
    return {
        pageNumberList: data.pageNumberList,
        pageRequestDTO: data.pageRequestDTO,
        prev: data.prev,
        next: data.next,
        totalCount: data.totalCount,
        prevPage: data.prevPage,
        nextPage: data.nextPage,
        totalPage: data.totalPage,
        current: data.current,
        lastPageNumber: data.lastPageNumber
    }
}