import { useState } from "react";
import Icons from "@/components/common/Icons";
import ImageView from "@/components/common/ImageView";

/**
 * MatchCard - 다가오는 경기를 위한 재사용 가능한 카드
 *
 * @param {Object} props
 * @param {Object} props.schedule - 경기 일정 데이터
 * @param {Function} props.onBook - 예매 핸들러
 */
export const MatchCard = ({ schedule = null, onBook = () => {} }) => {
  const [imageError, setImageError] = useState(false);

  if (!schedule) {
    return null;
  }

  const { match, matchDate, status } = schedule;
  const homeTeam = match?.homeTeam || {};
  const awayTeam = match?.awayTeam || {};

  // Format time
  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'playing':
        return 'bg-red-500 text-white';
      case 'playBefore':
        return 'bg-blue-500 text-white';
      case 'endPlaying':
        return 'bg-stone-400 text-white';
      case 'cancel':
        return 'bg-stone-800 text-white';
      default:
        return 'bg-stone-500 text-white';
    }
  };

  // Status text
  const getStatusText = (status) => {
    switch (status) {
      case 'playing':
        return '경기중';
      case 'playBefore':
        return '경기전';
      case 'endPlaying':
        return '종료';
      case 'cancel':
        return '취소';
      default:
        return '';
    }
  };

  const handleBook = () => {
    onBook(schedule.id);
  };

  // Date formatting utilities
  const matchDateObj = new Date(matchDate);
  const weekdayShort = matchDateObj.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const monthDay = matchDateObj.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });

  return (
    <article
      aria-label={`${homeTeam.name || '홈팀'} vs ${awayTeam.name || '원정팀'} 경기`}
      className="relative bg-white rounded-2xl p-6 flex flex-col overflow-hidden group border-2 border-[#e0d6c8]/80 hover:border-[#4a7c59]/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#4a7c59]/[0.02] to-transparent pointer-events-none" />

      {/* Header: Date Badge & Status */}
      <div className="relative flex justify-between items-start mb-5">
        <div className="inline-flex items-center gap-2">
          <div className="w-0.5 h-6 rounded-full bg-gradient-to-b from-[#4a7c59] to-[#4a7c59]/50" />
          <div>
            <p className="text-[9px] font-semibold text-stone-400 uppercase tracking-[0.15em]">
              {weekdayShort}
            </p>
            <p className="text-xs font-bold text-stone-700">
              {monthDay}
            </p>
          </div>
        </div>
        {status && status !== 'playBefore' && (
          <div className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${getStatusColor(status)}`}>
            {getStatusText(status)}
          </div>
        )}
      </div>

      {/* Teams Display */}
      <div className="relative flex items-center justify-between gap-3 mb-5">
        {/* Home Team */}
        <div className="flex-1 flex flex-col items-center">
          <div className="relative mb-2">
            <div className="absolute inset-0 bg-gradient-to-br from-[#4a7c59]/8 to-transparent rounded-full blur-md group-hover:blur-lg transition-all duration-300" />
            <div className="relative w-14 h-14 rounded-xl bg-white flex items-center justify-center overflow-hidden ring-1 ring-stone-200 group-hover:ring-[#4a7c59]/20 transition-all duration-300">
              {!imageError && homeTeam.logo ? (
                <ImageView
                  image={homeTeam.logo}
                  alt={`${homeTeam.name} 로고`}
                  className="w-10 h-10 object-contain"
                  onError={() => setImageError(true)}
                  byURL={homeTeam.id > 10 ? false : true}
                />
              ) : (
                <Icons.baseball className="w-6 h-6 text-stone-300" />
              )}
            </div>
          </div>
          <h4 className="font-headline-kr text-[13px] font-bold text-center leading-snug text-stone-900 group-hover:text-[#4a7c59] transition-colors duration-300 line-clamp-1 px-1" title={homeTeam.name || '홈팀'}>
            {homeTeam.name || '홈팀'}
          </h4>
          <p className="text-[8px] font-semibold text-stone-400 uppercase tracking-wider mt-0.5">HOME</p>
        </div>

        {/* VS Indicator */}
        <div className="flex-shrink-0 px-1">
          <div className="flex flex-col items-center gap-1">
            <span className="text-lg font-headline text-transparent bg-clip-text bg-gradient-to-br from-stone-500 to-stone-400 italic">
              VS
            </span>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100/90">
              <span className="text-[10px] font-bold text-stone-600 tabular-nums">
                {formatTime(matchDate)}
              </span>
            </div>
          </div>
        </div>

        {/* Away Team */}
        <div className="flex-1 flex flex-col items-center">
          <div className="relative mb-2">
            <div className="absolute inset-0 bg-gradient-to-br from-stone-400/8 to-transparent rounded-full blur-md group-hover:blur-lg transition-all duration-300" />
            <div className="relative w-14 h-14 rounded-xl bg-white flex items-center justify-center overflow-hidden ring-1 ring-stone-200 group-hover:ring-stone-300/40 transition-all duration-300">
              {!imageError && awayTeam.logo ? (
                <ImageView
                  image={awayTeam.logo}
                  alt={`${awayTeam.name} 로고`}
                  className="w-10 h-10 object-contain"
                  onError={() => setImageError(true)}
                  byURL={true}
                />
              ) : (
                <Icons.baseball className="w-6 h-6 text-stone-300" />
              )}
            </div>
          </div>
          <h4 className="font-headline-kr text-[13px] font-bold text-center leading-snug text-stone-900 group-hover:text-stone-600 transition-colors duration-300 line-clamp-1 px-1" title={awayTeam.name || '원정팀'}>
            {awayTeam.name || '원정팀'}
          </h4>
          <p className="text-[8px] font-semibold text-stone-400 uppercase tracking-wider mt-0.5">AWAY</p>
        </div>
      </div>

      {/* Book Button */}
      <button
        onClick={handleBook}
        aria-label={`${homeTeam.name || '홈팀'} vs ${awayTeam.name || '원정팀'} 경기 예매하기`}
        disabled={status === 'playing' || status === 'endPlaying' || status === 'cancel'}
        className={`relative w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#4a7c59]/50 focus:ring-offset-1 ${
          status === 'playing' || status === 'endPlaying' || status === 'cancel'
            ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
            : 'bg-[#4a7c59] text-white hover:bg-[#3d6b4a] hover:shadow-md active:scale-[0.98]'
        }`}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {status === 'playing' ? (
            <>경기 중</>
          ) : status === 'endPlaying' ? (
            <>종료</>
          ) : status === 'cancel' ? (
            <>취소</>
          ) : (
            <>
              <Icons.ticket className="w-3.5 h-3.5" />
              <span>예매하기</span>
            </>
          )}
        </span>
      </button>
    </article>
  );
};
