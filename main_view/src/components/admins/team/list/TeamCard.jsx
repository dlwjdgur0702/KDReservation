// src/components/team/TeamCard.jsx
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { formatEstablishedDate } from '../../../../utils/dateUtil';

const getInitial = (name) => name?.charAt(0).toUpperCase() || '?';

const getHomeStadium = (stadiumTeams) => {
  if (!stadiumTeams || stadiumTeams.length === 0) return null;
  const homeTeam = stadiumTeams.find((st) => st.isHome);
  return homeTeam ? homeTeam.stadium : stadiumTeams[0].stadium;
};

// 로고 URL 생성
const getLogoUrl = (team) => {
  if (team?.logo?.storedName) {
    return `http://localhost:8080/api/images/${team.logo.storedName}`;
  }
  return null;
};

export const TeamCard = ({ team, index, animating }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/admin/teams/${team.id}`);
  };

  const initial = getInitial(team.name);
  const stadium = getHomeStadium(team.stadiumTeams);
  const logoUrl = getLogoUrl(team);

  return (
    <div
      onClick={handleClick}
      className={`group relative bg-slate-800/50 hover:bg-slate-800/70 border border-slate-700/50 hover:border-primary/50 rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 ${animating ? 'opacity-0 animate-fade-in-up' : 'opacity-100'}`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-transparent group-hover:to-transparent transition-all duration-500 pointer-events-none" />

      <div className="flex items-start justify-between mb-4">
        {/* 로고 또는 초기 문자 */}
        {logoUrl ? (
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-primary to-primary-hover shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300">
            <img
              src={logoUrl}
              alt={team.name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300">
            <span className="text-white font-black text-xl">{initial}</span>
          </div>
        )}
        <svg className="w-5 h-5 text-slate-500 group-hover:text-primary group-hover:translate-x-1 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>

      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-light transition-colors line-clamp-1">
        {team.name}
      </h3>

      <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>{formatEstablishedDate(team.foundationDate)}</span>
      </div>

      {stadium && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate">{stadium.name}</span>
        </div>
      )}

      <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent group-hover:via-primary/50 transition-colors duration-300" />
    </div>
  );
};

TeamCard.propTypes = {
  team: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  animating: PropTypes.bool,
};

TeamCard.defaultProps = {
  animating: false,
};
