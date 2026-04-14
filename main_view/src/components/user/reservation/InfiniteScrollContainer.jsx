// main_view/src/components/user/reservation/InfiniteScrollContainer.jsx
import React, { useEffect, useRef, useCallback } from "react";
import PropTypes from "prop-types";

const InfiniteScrollContainer = ({
    children,
    hasNext,
    isLoading,
    onLoadMore,
    threshold = 200,
}) => {
    const observerTarget = useRef(null);

    const handleObserver = useCallback(
        (entries) => {
            const [target] = entries;
            if (target.isIntersecting && hasNext && !isLoading) {
                onLoadMore();
            }
        },
        [hasNext, isLoading, onLoadMore],
    );

    useEffect(() => {
        const element = observerTarget.current;
        if (!element) return;

        const observer = new IntersectionObserver(handleObserver, {
            root: null,
            rootMargin: `${threshold}px`,
            threshold: 0,
        });

        observer.observe(element);

        return () => {
            observer.unobserve(element);
            observer.disconnect();
        };
    }, [handleObserver, threshold]);

    return (
        <div>
            {children}
            <div ref={observerTarget} className="py-4" role="status" aria-live="polite">
                {isLoading && (
                    <div className="flex justify-center items-center" aria-busy="true" aria-label="데이터 불러오는 중">
                        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-2 text-sm text-gray-400">
                            불러오는 중...
                        </span>
                    </div>
                )}
                {!hasNext && !isLoading && (
                    <div className="text-center text-sm text-gray-500">
                        마지막 예약 내역입니다
                    </div>
                )}
            </div>
        </div>
    );
};

InfiniteScrollContainer.propTypes = {
    children: PropTypes.node.isRequired,
    hasNext: PropTypes.bool.isRequired,
    isLoading: PropTypes.bool.isRequired,
    onLoadMore: PropTypes.func.isRequired,
    threshold: PropTypes.number,
};

export default InfiniteScrollContainer;
