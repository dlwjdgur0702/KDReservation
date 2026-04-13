import React from "react";
import Icons from "./Icons";
/**
 * 
 * @param {*} param0 
 * @returns 
 */
const Pagination = ({
    pageData,
    onPageChange,
}) => {
    if(!pageData.pageNumberList || pageData.pageNumberList.length === 0) return null;

    return (
        <div className="flex justfy-center items-center gap-2 mt-8">

            <button
            onClick={() => onPageChange(pageData.prevPage)}
            disabled={!pageData.prev}
            className="w-8 h-8 flex items-center justify-center rounded bg-dark-surface border border-dark-border text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            <Icons.arrowLeft />
            </button>

            {/*페이지 번호 리스트 출력*/}
            {pageData.pageNumberList.map((page) => (
                <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`px-3 py-1 rounded border transition-colors ${
                    pageData.current === page
                    ? 'bg-primary border-primary text-white font-bold' //현재 페이지
                    : 'bg-dark-surface border-dark-border text-gray-400 hover:text-white hover:bg-white/10'
                }`}
                >
                    {page}
                </button>
            ))}

            <button
                onClick={() => onPageChange(pageData.nextPage)}
                disabled={!pageData.next} 
                className="w-8 h-8 flex items-center justify-center rounded bg-dark-surface border border-dark-border text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            <Icons.arrowRight />        
            </button>
        </div>

    );
};
export default Pagination;