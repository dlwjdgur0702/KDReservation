// src/components/admins/stadium/StadiumAdminHeader.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const StadiumAdminHeader = ({ title, subtitle, onBack, actions }) => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-start mb-10">
      <div>
        <div className="flex items-center gap-3 mb-2">
          {onBack && (
            <button
              onClick={onBack}
              className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 mr-2 group"
            >
              <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
            </button>
          )}
          <div className="w-2 h-8 bg-primary rounded-full shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
          <h2 className="text-3xl font-bold tracking-tight text-white">
            {title}
          </h2>
        </div>
        <p className="text-gray-400 ml-5 text-sm font-medium">
          {subtitle}
        </p>
      </div>

      <div className="flex gap-4">
        {actions?.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className={`
              px-6 py-2.5 rounded-xl font-bold transition-all active:scale-95 flex items-center gap-2
              ${action.variant === 'primary' 
                ? 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20' 
                : 'bg-white/5 hover:bg-white/10 text-white border border-white/5'}
            `}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default StadiumAdminHeader;
