// src/components/admins/stadium/StadiumDropdown.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

const StadiumDropdown = ({ currentStadium, stadiums, stadiumId }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative ml-5" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          flex items-center justify-between w-64 
          bg-white/5 backdrop-blur-md border border-white/10 
          px-5 py-2.5 rounded-2xl text-sm transition-all
          hover:bg-white/10 hover:border-white/20
          shadow-lg
        "
      >
        <span className="font-bold text-white tracking-tight">
          {currentStadium?.name}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-primary' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-[115%] left-0 z-50 w-64 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl py-2 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="px-5 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-white/5 mb-1">
            구장 목록
          </div>
          <div className="max-h-60 overflow-y-auto scrollbar-hide">
            {stadiums?.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  navigate(`/admin/stadiums/${s.id}`);
                  setIsOpen(false);
                }}
                className={`
                  w-full text-left px-5 py-3.5 text-sm transition-all
                  ${s.id === stadiumId
                    ? 'text-primary bg-primary/10 font-bold'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'}
                `}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StadiumDropdown;
