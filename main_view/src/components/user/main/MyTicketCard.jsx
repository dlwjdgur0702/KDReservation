import { UserDefaultCard } from "@/components/common/card";
import { useState } from "react";
import Icons from "@/components/common/Icons";

/**
 * MyTicketCard - 사용자의 다음 경기 티켓을 강조하고 빠른 액세스 제공
 *
 * @param {Object} props
 * @param {boolean} props.isLoggedIn - 로그인 상태
 * @param {Object} props.ticket - 티켓 정보 (선택)
 * @param {Function} props.onOpenTicket - 모바일 티켓 열기 핸들러
 * @param {Function} props.onLogin - 로그인 핸들러
 * @param {Function} props.onNavigate - 경기 일정 페이지로 이동 핸들러
 */
export const MyTicketCard = ({
  isLoggedIn = false,
  ticket = null,
  onOpenTicket = () => {},
  onLogin = () => {},
  onNavigate = () => {},
}) => {
  const [imageError, setImageError] = useState(false);

  // D-day 계산
  const calculateDDay = (matchDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const match = new Date(matchDate);
    match.setHours(0, 0, 0, 0);
    const diffTime = match - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? `D-${diffDays}` : 'D-Day';
  };

  return (
    <UserDefaultCard bgColor="bg-[#4a7c59]" textColor="text-white" borderColor="">
      {/* Decorative Elements */}
      <div className="absolute -right-16 -top-16 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-[#c4a66a]/20 rounded-full blur-2xl" />

      {isLoggedIn && ticket ? (
        // Logged in: Show ticket info
        <div className="relative z-10">
          {/* Top Section: D-day Badge & Venue */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div className="flex items-center gap-3">
              <span className="bg-[#c4a66a] text-white px-5 py-2 rounded-full text-sm font-bold font-headline-kr shadow-lg">
                {calculateDDay(ticket.matchDate)}
              </span>
              <div className="h-px flex-1 bg-white/20 hidden sm:block" />
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <Icons.stadium className="w-5 h-5" />
              <span className="text-sm font-medium">{ticket.venue || '인천 SSG 랜더스필드'}</span>
            </div>
          </div>

          {/* Match Info - Enhanced */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-[#d8f0de] uppercase tracking-wider mb-3">
              나의 다음 직관 경기
            </p>

            {/* Teams Display */}
            <div className="flex items-center justify-between gap-4 mb-6 bg-white/5 rounded-2xl p-6 backdrop-blur-sm">
              {/* Home Team */}
              <div className="flex-1 text-center">
                <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-white/10 flex items-center justify-center overflow-hidden border-2 border-white/20">
                  {!imageError && ticket.homeTeamLogo ? (
                    <img
                      src={ticket.homeTeamLogo}
                      alt={ticket.homeTeam || '홈팀'}
                      className="w-14 h-14 object-contain"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <Icons.baseball className="w-10 h-10 text-white/40" />
                  )}
                </div>
                <p className="font-headline-kr font-bold text-lg leading-tight">
                  {ticket.homeTeam || 'SSG 랜더스'}
                </p>
                <p className="text-xs text-[#d8f0de] uppercase tracking-wide">HOME</p>
              </div>

              {/* VS */}
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                  <span className="text-xl font-headline font-bold text-white/80 italic">VS</span>
                </div>
              </div>

              {/* Away Team */}
              <div className="flex-1 text-center">
                <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-white/10 flex items-center justify-center overflow-hidden border-2 border-white/20">
                  {!imageError && ticket.awayTeamLogo ? (
                    <img
                      src={ticket.awayTeamLogo}
                      alt={ticket.awayTeam || '원정팀'}
                      className="w-14 h-14 object-contain"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <Icons.baseball className="w-10 h-10 text-white/40" />
                  )}
                </div>
                <p className="font-headline-kr font-bold text-lg leading-tight">
                  {ticket.awayTeam || 'KIA 타이거즈'}
                </p>
                <p className="text-xs text-[#d8f0de] uppercase tracking-wide">AWAY</p>
              </div>
            </div>

            {/* Date & Seat Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Icons.calendar className="w-5 h-5 text-[#c4a66a]" />
                  <span className="text-xs text-[#d8f0de] uppercase tracking-wide">경기일</span>
                </div>
                <p className="font-semibold text-sm">
                  {ticket.date || '3월 29일 (금) 14:30'}
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Icons.armchair className="w-5 h-5 text-[#c4a66a]" />
                  <span className="text-xs text-[#d8f0de] uppercase tracking-wide">좌석</span>
                </div>
                <p className="font-semibold text-sm">
                  {ticket.seat || '1루 응원지정석 104블록'}
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={onOpenTicket}
            aria-label="모바일 티켓 열기"
            className="w-full bg-white text-[#4a7c59] py-4 rounded-xl font-bold hover:bg-stone-100 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 focus:outline-none focus:ring-4 focus:ring-white/50 active:scale-95 flex items-center justify-center gap-2 group"
          >
            <span>모바일 티켓 열기</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      ) : isLoggedIn ? (
        // Logged in but no tickets
        <div className="flex flex-col items-center justify-center text-center py-16 relative z-10">
          <div className="w-20 h-20 mb-6 rounded-full bg-white/10 flex items-center justify-center">
            <Icons.ticket className="w-12 h-12 text-white/60" />
          </div>
          <h3 className="text-2xl font-headline-kr font-bold mb-3 text-white">
            예매한 티켓이 없습니다
          </h3>
          <p className="text-sm text-[#d8f0de] mb-8 max-w-xs mx-auto">
            오늘의 경기를 예매하고 야구장을 응원하세요!
          </p>
          <button
            onClick={onNavigate}
            aria-label="경기 일정 보기"
            className="bg-white/10 hover:bg-white/20 text-white border border-white/30 px-8 py-3 rounded-xl font-semibold transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-white/50 active:scale-95 flex items-center gap-2 group"
          >
            <span>경기 일정 보기</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      ) : (
        // Not logged in: Show login prompt
        <div className="flex flex-col items-center justify-center text-center py-16 relative z-10">
          <div className="w-20 h-20 mb-6 rounded-full bg-[#c4a66a]/20 flex items-center justify-center">
            <Icons.ticket className="w-12 h-12 text-[#c4a66a]" />
          </div>
          <h3 className="text-2xl font-headline-kr font-bold mb-3 text-white">
            예매한 티켓이 있나요?
          </h3>
          <p className="text-sm text-[#d8f0de] mb-8 max-w-xs mx-auto">
            로그인하고 나의 예매내역과<br />모바일 티켓을 바로 확인하세요.
          </p>
          <button
            onClick={onLogin}
            aria-label="로그인하기"
            className="w-full bg-white text-[#4a7c59] py-4 rounded-xl font-bold hover:bg-stone-100 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 focus:outline-none focus:ring-4 focus:ring-white/50 active:scale-95"
          >
            로그인하기
          </button>
        </div>
      )}
    </UserDefaultCard>
  );
};
