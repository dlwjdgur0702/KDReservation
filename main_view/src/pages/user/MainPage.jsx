import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { scheduleActions, scheduleSelectors } from "@/store";
import { loginSelectors } from "@/store";
import {
  HeroSection,
  MyTicketCard,
  MatchCard,
  SectionHeader,
  LoadingSkeletons,
  ErrorState,
} from "@/components/user/main";

const MainPage = () => {
  const navigate = useNavigate();
  const schedules = scheduleSelectors.useSchedules();
  const loading = scheduleSelectors.useLoading();
  const error = scheduleSelectors.useError();
  const isAuthenticated = loginSelectors.useIsAuthenticated();
  const user = loginSelectors.useUser();

  useEffect(() => {
    scheduleActions.fetchUpcomingSchedules(10);
  }, []);

  // 다가오는 경기
  const upcomingMatches = schedules || [];

  // 스크롤 컨테이너 참조
  const scrollContainerRef = useRef(null);

  // 스크롤 가능 상태 추적
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // 스크롤 상태 업데이트
  const updateScrollState = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  // 스크롤 이벤트 리스너
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', updateScrollState);
      // 초기 상태 업데이트
      updateScrollState();

      return () => {
        scrollContainer.removeEventListener('scroll', updateScrollState);
      };
    }
  }, [upcomingMatches]);

  // 스크롤 핸들러
  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const cardWidth = window.innerWidth >= 640 ? 352 : 320; // sm:w-88 = 352px, w-80 = 320px
      const gap = 24; // gap-6 = 1.5rem = 24px
      const scrollAmount = cardWidth + gap;
      const newScrollLeft =
        direction === "left"
          ? scrollContainerRef.current.scrollLeft - scrollAmount
          : scrollContainerRef.current.scrollLeft + scrollAmount;

      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    }
  };

  // 예매 핸들러
  const handleBook = (scheduleId) => {
    navigate(`/detail/${scheduleId}`);
  };

  // 로그인 핸들러
  const handleLogin = () => {
    navigate("/login");
  };

  // 모바일 티켓 열기 핸들러
  const handleOpenTicket = () => {
    // TODO: 모바일 티켓 페이지로 이동 또는 모달 열기
    navigate("/my-tickets");
  };

  // 재시도 핸들러
  const handleRetry = () => {
    scheduleActions.fetchUpcomingSchedules(10);
  };

  // 전체 에러 상태
  if (error) {
    return (
      <main className="min-h-screen">
        <ErrorState
          message={error}
          onRetry={handleRetry}
          type="full"
        />
      </main>
    );
  }

  return (
    <div>
      <main>
        {/* Hero Section */}
        <HeroSection schedules={schedules} />

        {/* Section 1: 다가오는 경기 (가로 스크롤) */}
        <section className="py-16 md:py-24 bg-[#faf6f0]">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <SectionHeader
              subtitle="Summer Season"
              title="다가오는 경기"
              showNavigation={upcomingMatches.length > 0}
              onNavigateLeft={() => scroll("left")}
              onNavigateRight={() => scroll("right")}
              canScrollLeft={canScrollLeft}
              canScrollRight={canScrollRight}
              itemCount={upcomingMatches.length}
            />

            {/* Horizontal Scroll Container */}
            <div className="relative">
              {/* Scroll Area */}
              {loading ? (
                <div
                  ref={scrollContainerRef}
                  className="flex gap-6 overflow-x-auto overflow-y-visible pb-6 pl-6 pr-20 md:pl-0 md:pr-6 snap-x snap-mandatory scrollbar-hide"
                >
                  <LoadingSkeletons type="match" />
                  <LoadingSkeletons type="match" />
                  <LoadingSkeletons type="match" />
                </div>
              ) : upcomingMatches.length > 0 ? (
                <div
                  ref={scrollContainerRef}
                  className="flex gap-6 overflow-x-auto overflow-y-visible pt-1 pb-6 pl-6 pr-20 md:pl-0 md:pr-6 snap-x snap-mandatory scrollbar-hide scroll-smooth"
                >
                  {upcomingMatches.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="flex-shrink-0 w-80 sm:w-88 snap-start"
                    >
                      <MatchCard schedule={schedule} onBook={handleBook} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-stone-500 text-lg">예정된 경기가 없습니다.</p>
                </div>
              )}

              {/* Fade Indicators */}
              {canScrollLeft && (
                <div className="absolute left-0 top-0 bottom-0 w-12 md:w-16 bg-gradient-to-r from-[#faf6f0] to-transparent z-10 pointer-events-none transition-opacity duration-300" />
              )}
              {canScrollRight && (
                <div className="absolute right-0 top-0 bottom-0 w-12 md:w-16 bg-gradient-to-l from-[#faf6f0] to-transparent z-10 pointer-events-none transition-opacity duration-300" />
              )}
            </div>
          </div>
        </section>

        {/* Section 2: 내 티켓 (별도 섹션) */}
        <section className="pt-8 bg-[#faf6f0]">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeader
              subtitle="My Tickets"
              title="내 예매"
            />

            {loading ? (
              <LoadingSkeletons type="ticket" />
            ) : (
              <MyTicketCard
                isLoggedIn={isAuthenticated}
                ticket={user?.nextTicket}
                onOpenTicket={handleOpenTicket}
                onLogin={handleLogin}
                onNavigate={() => navigate("/stadium")}
              />
            )}
          </div>
        </section>
      </main>

      {/* Pagination (Future implementation) */}
      {/* <div className="flex justify-center mt-12 mb-8">
        <Pagination />
      </div> */}
    </div>
  );
};

export default MainPage;
