// main_view/src/components/user/reservation/InfiniteScrollContainer.jsx
import React, { useEffect, useRef, useCallback } from "react";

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
        };
    }, [handleObserver, threshold]);

    return (
        <div>
            {children}
            <div ref={observerTarget} className="py-4">
                {isLoading && (
                    <div className="flex justify-center items-center">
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

export default InfiniteScrollContainer;
