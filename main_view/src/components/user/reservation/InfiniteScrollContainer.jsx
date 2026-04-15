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
            <div
                ref={observerTarget}
                className="py-6"
                role="status"
                aria-live="polite"
                aria-busy={isLoading}
            >
                {isLoading && (
                    <div
                        className="flex flex-col items-center justify-center gap-3"
                        aria-label="추가 데이터 불러오는 중"
                    >
                        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm text-gray-400">
                            불러오는 중...
                        </span>
                    </div>
                )}
                {!hasNext && !isLoading && children && (
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                        <span>모든 예약 내역을 불러왔습니다</span>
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
