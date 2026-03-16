// src/components/team/TeamCountBadge.jsx
import PropTypes from 'prop-types';

export const TeamCountBadge = ({ count }) => {
  return (
    <div className="fixed bottom-6 right-6 bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-full px-4 py-2 shadow-xl">
      <span className="text-sm text-slate-400">
        총 <span className="text-primary font-bold">{count}</span>개 팀
      </span>
    </div>
  );
};

TeamCountBadge.propTypes = {
  count: PropTypes.number.isRequired,
};
