// src/components/team/TeamList.jsx
import { TeamCard } from './TeamCard';

export const TeamList = ({ teams, animating }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {teams.map((team, index) => (
        <TeamCard key={team.id} team={team} index={index} animating={animating} />
      ))}
    </div>
  );
};
