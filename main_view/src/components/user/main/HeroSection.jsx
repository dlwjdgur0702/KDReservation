import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import { scheduleSelectors } from "@/store";

/**
 * HeroSection - 풀 블리드 야구장 배경에 역동적인 헤드라인과 CTA
 *
 * @param {Object} props
 * @param {Array} props.schedules - 경기 일정 데이터
 */
export const HeroSection = ({ schedules = [] }) => {
  const navigate = useNavigate();

  // 오늘의 경기 찾기
  const todayMatch = useMemo(() => {
    if (!schedules || schedules.length === 0) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return schedules.find((schedule) => {
      const matchDate = new Date(schedule.matchDate);
      matchDate.setHours(0, 0, 0, 0);
      return matchDate.getTime() === today.getTime();
    });
  }, [schedules]);

  const handleBookNow = () => {
    if (todayMatch) {
      navigate(`/detail/${todayMatch.id}`);
    } else {
      navigate("/stadium");
    }
  };

  return (
    <section
      aria-label="오늘의 야구 경기 소개"
      className="relative min-h-[700px] flex items-center overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          alt="야구장 경기장"
          className="w-full h-full object-cover brightness-[0.6] saturate-[0.9]"
          src="https://images.unsplash.com/photo-1508344928928-7165b67de128?q=80&w=2070"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-900/70 via-stone-900/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full py-24">
        <div className="max-w-2xl">
          {/* Headline */}
          <h1 className="font-headline text-7xl md:text-9xl text-white mb-6 leading-none uppercase italic font-bold tracking-tight animate-fade-in-up">
            오늘의 <br />
            <span className="text-[#c8e8d0]">야구 경기는?</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-stone-300 mb-10 max-w-lg leading-relaxed">
            HIT3에서 야구장의 재미와 즐거움을 경험해보세요.
            오늘의 경기를 놓치지 마세요.
          </p>

          {/* Today's Match Preview */}
          {todayMatch && (
            <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-white/80 text-sm uppercase tracking-wide mb-2">
                      오늘의 경기
                    </p>
                    <p className="text-white font-headline-kr font-bold text-xl">
                      {todayMatch.match?.homeTeam?.name || '홈팀'} vs{" "}
                      {todayMatch.match?.awayTeam?.name || '원정팀'}
                    </p>
                    <p className="text-white/70 text-sm mt-1">
                      {todayMatch.match?.stadium?.name || '경기장'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/60 text-sm">시작 시간</p>
                    <p className="text-white font-semibold">
                      {new Date(todayMatch.matchDate).toLocaleTimeString('ko-KR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CTA Button */}
          <button
            onClick={handleBookNow}
            aria-label="지금 예매하기"
            className="bg-[#4a7c59] text-white px-10 py-4 rounded-xl font-bold shadow-lg hover:translate-y-[-4px] hover:shadow-xl hover:bg-[#5a8c69] transition-all duration-300 uppercase tracking-wide focus:outline-none focus:ring-4 focus:ring-[#4a7c59]/50 active:scale-95 animate-fade-in-up"
            style={{ animationDelay: '400ms' }}
          >
            지금 예매하기
          </button>
        </div>
      </div>
    </section>
  );
};
