/**
 * ErrorState - 에러 상태 컴포넌트
 *
 * @param {Object} props
 * @param {string} props.message - 에러 메시지
 * @param {Function} props.onRetry - 재시도 핸들러
 * @param {string} props.type - 에러 타입 ('full', 'card')
 */
export const ErrorState = ({
  message = "경기 일정을 불러오는데 실패했습니다.",
  onRetry = () => {},
  type = "card",
}) => {
  if (type === "full") {
    return (
      <div
        role="alert"
        aria-live="polite"
        className="bg-red-500/5 border border-red-500/20 rounded-2xl p-16 text-center backdrop-blur-sm max-w-2xl mx-auto my-24"
      >
        <div className="w-20 h-20 text-red-400 mx-auto mb-6">
          <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-red-600 font-headline-kr font-bold text-2xl mb-4">
          일시적인 오류가 발생했습니다
        </h3>
        <p className="text-stone-600 mb-8 max-w-md mx-auto">
          {message}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onRetry}
            aria-label="다시 시도"
            className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 font-semibold shadow-md hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-red-500/50 active:scale-95"
          >
            다시 시도
          </button>
          <button
            onClick={() => window.location.reload()}
            aria-label="페이지 새로고침"
            className="px-8 py-3 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-xl transition-all duration-300 font-semibold focus:outline-none focus:ring-4 focus:ring-stone-300/50 active:scale-95"
          >
            페이지 새로고침
          </button>
        </div>
      </div>
    );
  }

  // Card type error
  return (
    <div
      role="alert"
      aria-live="polite"
      className="bg-red-500/5 border border-red-500/20 rounded-xl p-8 text-center backdrop-blur-sm"
    >
      <div className="w-12 h-12 text-red-400 mx-auto mb-4">
        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <p className="text-red-600 font-semibold text-sm mb-4">{message}</p>
      <button
        onClick={onRetry}
        aria-label="다시 시도"
        className="text-sm text-red-600 hover:text-red-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-red-500/50 rounded px-2 py-1"
      >
        다시 시도
      </button>
    </div>
  );
};
