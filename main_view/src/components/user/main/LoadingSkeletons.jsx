/**
 * LoadingSkeletons - 스켈레톤 로딩 컴포넌트
 *
 * @param {Object} props
 * @param {string} props.type - 스켈레톤 타입 ('hero', 'today', 'match', 'ticket')
 */
export const LoadingSkeletons = ({ type = "match" }) => {
  const shimmerClass = "relative overflow-hidden bg-stone-200 rounded";
  const shimmerEffect = "absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent";

  if (type === "hero") {
    return (
      <div className="relative min-h-[700px] flex items-center overflow-hidden bg-stone-200">
        <div className="absolute inset-0 bg-stone-300 animate-pulse" />
      </div>
    );
  }

  if (type === "today") {
    return (
      <div
        aria-busy="true"
        aria-label="오늘의 경기 불러오는 중"
        className="md:col-span-8 bg-[#f0ece4] rounded-2xl p-10 relative overflow-hidden"
      >
        <div className={`${shimmerClass} h-8 w-32 mb-8`}>
          <div className={shimmerEffect} />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-12 mb-12">
          {/* Home Team */}
          <div className="flex-1">
            <div className={`${shimmerClass} w-24 h-24 mx-auto mb-4`}>
              <div className={shimmerEffect} />
            </div>
            <div className={`${shimmerClass} h-8 w-32 mx-auto mb-2`}>
              <div className={shimmerEffect} />
            </div>
            <div className={`${shimmerClass} h-4 w-16 mx-auto`}>
              <div className={shimmerEffect} />
            </div>
          </div>

          {/* VS */}
          <div className="text-center">
            <div className={`${shimmerClass} h-16 w-16 mx-auto mb-4`}>
              <div className={shimmerEffect} />
            </div>
            <div className={`${shimmerClass} h-8 w-32 mx-auto`}>
              <div className={shimmerEffect} />
            </div>
          </div>

          {/* Away Team */}
          <div className="flex-1">
            <div className={`${shimmerClass} w-24 h-24 mx-auto mb-4`}>
              <div className={shimmerEffect} />
            </div>
            <div className={`${shimmerClass} h-8 w-32 mx-auto mb-2`}>
              <div className={shimmerEffect} />
            </div>
            <div className={`${shimmerClass} h-4 w-16 mx-auto`}>
              <div className={shimmerEffect} />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-6 border-t border-stone-300">
          <div className={`${shimmerClass} h-6 w-48`}>
            <div className={shimmerEffect} />
          </div>
          <div className={`${shimmerClass} h-12 w-32`}>
            <div className={shimmerEffect} />
          </div>
        </div>
      </div>
    );
  }

  if (type === "ticket") {
    return (
      <div
        aria-busy="true"
        aria-label="내 티켓 불러오는 중"
        className="bg-[#4a7c59] rounded-2xl p-8 relative overflow-hidden"
      >
        <div className="relative bg-white/10 rounded h-32 mb-6">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
        </div>
        <div className={`${shimmerClass} h-6 w-24 mb-4`}>
          <div className={shimmerEffect} />
        </div>
        <div className={`${shimmerClass} h-8 w-48 mb-2`}>
          <div className={shimmerEffect} />
        </div>
        <div className={`${shimmerClass} h-16 w-full`}>
          <div className={shimmerEffect} />
        </div>
      </div>
    );
  }

  // Default match skeleton
  return (
    <div
      aria-busy="true"
      aria-label="경기 정보 불러오는 중"
      className="bg-white rounded-xl p-6 relative overflow-hidden"
    >
      <div className={`${shimmerClass} h-6 w-24 mb-6`}>
        <div className={shimmerEffect} />
      </div>

      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex-1">
          <div className={`${shimmerClass} w-16 h-16 mx-auto mb-2`}>
            <div className={shimmerEffect} />
          </div>
          <div className={`${shimmerClass} h-5 w-20 mx-auto mb-1`}>
            <div className={shimmerEffect} />
          </div>
          <div className={`${shimmerClass} h-3 w-10 mx-auto`}>
            <div className={shimmerEffect} />
          </div>
        </div>

        <div className="text-center">
          <div className={`${shimmerClass} h-8 w-8 mx-auto mb-2`}>
            <div className={shimmerEffect} />
          </div>
          <div className={`${shimmerClass} h-4 w-16 mx-auto`}>
            <div className={shimmerEffect} />
          </div>
        </div>

        <div className="flex-1">
          <div className={`${shimmerClass} w-16 h-16 mx-auto mb-2`}>
            <div className={shimmerEffect} />
          </div>
          <div className={`${shimmerClass} h-5 w-20 mx-auto mb-1`}>
            <div className={shimmerEffect} />
          </div>
          <div className={`${shimmerClass} h-3 w-10 mx-auto`}>
            <div className={shimmerEffect} />
          </div>
        </div>
      </div>

      <div className={`${shimmerClass} h-5 w-32 mb-6`}>
        <div className={shimmerEffect} />
      </div>

      <div className={`${shimmerClass} h-12 w-full`}>
        <div className={shimmerEffect} />
      </div>
    </div>
  );
};
