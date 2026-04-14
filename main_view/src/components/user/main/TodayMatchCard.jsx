import Icons from "@/components/common/Icons";

/**
 * TodayMatchCard - 오늘의 경기를 대형 카드로 강조
 *
 * @param {Object} props
 * @param {Object} props.schedule - 경기 일정 데이터
 * @param {Function} props.onBook - 예매 핸들러
 */
export const TodayMatchCard = ({ schedule = null, onBook = () => {} }) => {
  if (!schedule) {
    return null;
  }

  const { match, matchDate } = schedule;
  const homeTeam = match?.homeTeam || {};
  const awayTeam = match?.awayTeam || {};
  const stadium = match?.stadium || {};

  // Format date and time
  const formatDateTime = (dateStr) => {
    const date = new Date(dateStr);
    const month = date.toLocaleDateString('en-US', { month: 'long' });
    const day = date.getDate();

    // Ordinal suffix logic (1st, 2nd, 3rd, 4th, etc.)
    const getOrdinalSuffix = (day) => {
      if (day > 3 && day < 21) return 'th';
      switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };

    const time = date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return { date: `${month} ${day}${getOrdinalSuffix(day)}`, time };
  };

  const { date, time } = formatDateTime(matchDate);

  const handleBook = () => {
    onBook(schedule.id);
  };

  return (
    <article
      aria-label={`${homeTeam.name || '홈팀'} vs ${awayTeam.name || '원정팀'} 경기`}
      className="md:col-span-8 bg-[#f0ece4] rounded-2xl p-10 relative overflow-hidden group shadow-xl border border-stone-200"
    >
      <div className="relative z-10">
        {/* Featured Badge */}
        <div className="bg-[#c4a66a] text-white px-6 py-2 rounded-full text-sm font-bold inline-block mb-8 uppercase tracking-wider">
          오늘의 경기
        </div>

        {/* Teams Display */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-12 mb-12">
          <TeamDisplay
            name={homeTeam.name || '홈팀'}
            role="Home"
            logo={homeTeam.logoUrl}
          />
          <div className="text-center">
            <span className="text-6xl font-headline text-stone-400 italic uppercase font-bold">
              VS
            </span>
            <div className="mt-4 px-6 py-2 bg-white/50 rounded-full font-bold text-[#4a7c59] text-sm uppercase tracking-wide">
              {date}, {time}
            </div>
          </div>
          <TeamDisplay
            name={awayTeam.name || '원정팀'}
            role="Away"
            logo={awayTeam.logoUrl}
          />
        </div>

        {/* Bottom Section: Venue & CTA */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 pt-6 border-t border-stone-300">
          <p className="text-stone-500 font-semibold flex items-center gap-2">
            <Icons.stadium className="w-6 h-6" />
            경기장 : {stadium.name || '인천 SSG 랜더스필드'}
          </p>
          <button
            onClick={handleBook}
            aria-label={`${homeTeam.name || '홈팀'} vs ${awayTeam.name || '원정팀'} 경기 예매하기`}
            className="bg-[#4a7c59] text-white px-10 py-4 rounded-xl font-bold shadow-lg hover:translate-y-[-4px] hover:shadow-xl hover:bg-[#5a8c69] transition-all duration-300 uppercase tracking-wide focus:outline-none focus:ring-4 focus:ring-[#4a7c59]/50 active:scale-95 whitespace-nowrap"
          >
            예매하기
          </button>
        </div>
      </div>
    </article>
  );
};

/**
 * TeamDisplay - 팀 정보 표시 컴포넌트
 */
const TeamDisplay = ({ name = "", role = "", logo = null }) => {
  return (
    <div className="text-center sm:text-left">
      <div className="w-24 h-24 mb-4 mx-auto sm:mx-0 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden group-hover:scale-110 transition-transform duration-300">
        {logo ? (
          <img src={logo} alt={`${name} 로고`} className="w-16 h-16 object-contain" />
        ) : (
          <Icons.baseball className="w-10 h-10 text-stone-300" />
        )}
      </div>
      <h3 className="font-headline text-3xl font-bold uppercase">{name}</h3>
      <p className="text-stone-400 text-sm uppercase font-semibold tracking-wide">
        {role}
      </p>
    </div>
  );
};
