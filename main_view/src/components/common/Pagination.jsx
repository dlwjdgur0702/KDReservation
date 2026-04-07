import React from "react";

const Pagination = ({
    current,
    pageNumberList,
    prev,
    next,
    prevPage,
    nextPage,
    onPageChange
}) => {

    if(!pageNumberList || pageNumberList.length === 0) return null;

    return (
        <div className="flex justfy-center items-center gap-2 mt-8">

            <button
            onClick={() => onPageChange(prevPage)}
            disabled={!prev}
            className="px-3 py-1 rounded bg-dark-surface border text-white
            hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            </button>

            {/*페이지 번호 리스트 출력*/}
            {pageNumberList.map((page) => (
                <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`px-3 py-1 rounded border transition-colors ${
                    current === page
                    ? 'bg-primary border-primary text-white font-bold' //현재 페이지
                    : 'bg-dark-surface border-dark-border text-gray-400 hover:text-white hover:bg-white/10'
                }`}
                >
                    {page}
                </button>
            ))}

            <button
                onClick={() => onPageChange(nextPage)}
                disabled={!next} 
                className="px-3 py-1 rounded bg-dark-surface border text-white
                hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">

            </button>

        </div>

    );
};
export default Pagination;