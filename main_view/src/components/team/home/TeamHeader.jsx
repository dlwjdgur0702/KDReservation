// src/components/team/TeamHeader.jsx
import { useNavigate } from 'react-router-dom';
import { Button } from '../../common';

export const TeamHeader = () => {
  const navigate = useNavigate();

  const handleAddTeam = () => {
    navigate('/admin/teams/add');
  };

  return (
    <header className="mb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
            팀 <span className="text-primary">관리</span>
          </h1>
          <p className="text-slate-400 text-sm">
            스포츠 팀 정보를 관리하고 구장을 연결하세요
          </p>
        </div>
        <Button onClick={handleAddTeam} variant="primary">
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            팀 추가
          </span>
        </Button>
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </header>
  );
};
