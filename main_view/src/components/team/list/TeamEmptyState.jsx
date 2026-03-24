// src/components/team/TeamEmptyState.jsx
import { useNavigate } from 'react-router-dom';
import { Button } from '../../common';

export const TeamEmptyState = () => {
  const navigate = useNavigate();

  const handleAddTeam = () => {
    navigate('/admin/teams/add');
  };

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">등록된 팀이 없습니다</h3>
      <p className="text-slate-500 text-sm mb-6">첫 번째 팀을 등록하여 시작하세요</p>
      <Button onClick={handleAddTeam} variant="primary">
        팀 추가하기
      </Button>
    </div>
  );
};
