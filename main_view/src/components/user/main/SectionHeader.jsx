/**
 * SectionHeader - 섹션 헤더 컴포넌트
 *
 * @param {Object} props
 * @param {string} props.subtitle - 작은 제목 (예: "Summer Season")
 * @param {string} props.title - 메인 제목 (예: "다가오는 경기")
 * @param {boolean} props.showNavigation - 좌우 이동 버튼 표시 여부
 * @param {Function} props.onNavigateLeft - 왼쪽 이동 핸들러
 * @param {Function} props.onNavigateRight - 오른쪽 이동 핸들러
 * @param {boolean} props.canScrollLeft - 왼쪽 스크롤 가능 여부
 * @param {boolean} props.canScrollRight - 오른쪽 스크롤 가능 여부
 * @param {number} props.itemCount - 아이템 개수 (비어있을 때 버튼 숨김 처리)
 */
export const SectionHeader = ({
  subtitle = "",
  title = "",
  showNavigation = false,
  onNavigateLeft = null,
  onNavigateRight = null,
  canScrollLeft = false,
  canScrollRight = false,
  itemCount = 0,
}) => {
  return (
    <div className="flex justify-between items-end mb-12">
      {/* Title Group */}
      <div className="flex flex-col gap-2">
        {subtitle && (
          <span className="text-[#705c30] font-bold uppercase tracking-[0.2em] text-xs">
            {subtitle}
          </span>
        )}
        <h2 className="font-headline-kr text-4xl md:text-5xl text-on-surface uppercase tracking-wide">
          {title}
        </h2>
      </div>

      {/* Navigation Buttons */}
      {showNavigation && itemCount > 0 && (
        <div className="flex gap-2" role="group" aria-label="경기 목록 탐색">
          <button
            onClick={onNavigateLeft}
            disabled={!canScrollLeft}
            aria-label="이전 경기 보기"
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-[#4a7c59]/50 ${
              canScrollLeft
                ? 'bg-white border border-stone-200 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 text-stone-600 hover:text-[#4a7c59]'
                : 'bg-stone-100 border border-stone-200 text-stone-300 cursor-not-allowed'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={onNavigateRight}
            disabled={!canScrollRight}
            aria-label="다음 경기 보기"
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-[#4a7c59]/50 ${
              canScrollRight
                ? 'bg-white border border-stone-200 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 text-stone-600 hover:text-[#4a7c59]'
                : 'bg-stone-100 border border-stone-200 text-stone-300 cursor-not-allowed'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};
