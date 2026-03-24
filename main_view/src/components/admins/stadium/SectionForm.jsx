// src/components/admins/stadium/SectionForm.jsx
import React from 'react';

const SectionForm = ({ formData, onChange, onSubmit, onCancel, submitLabel }) => {
  return (
    <form onSubmit={onSubmit} className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl">
      <div className="space-y-8">
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">구역 이름</label>
          <input
            type="text"
            name="sectionName"
            placeholder="예: VIP 라운지"
            value={formData.sectionName}
            onChange={onChange}
            className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-gray-600 text-white"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">층수</label>
          <input
            type="text"
            name="floor"
            placeholder="예: 2 (층수만 입력)"
            maxLength="1"
            value={formData.floor}
            onChange={onChange}
            className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-gray-600 text-white"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">가격 (원)</label>
          <input
            type="number"
            name="price"
            placeholder="예: 172000"
            value={formData.price}
            onChange={onChange}
            className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-gray-600 font-mono text-primary font-bold text-lg"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">상태</label>
          <div className="relative">
            <select
              name="status"
              value={formData.status}
              onChange={onChange}
              className="w-full bg-dark-bg/50 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary/50 transition-all appearance-none cursor-pointer text-white"
            >
              <option value="정상">정상 운영</option>
              <option value="공사중">공사중</option>
              <option value="폐쇄">일시 폐쇄</option>
            </select>
            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">▼</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 mt-12">
        <button
          type="button"
          onClick={onCancel}
          className="px-10 py-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold transition-all text-gray-300"
        >
          취소
        </button>
        <button
          type="submit"
          className="px-12 py-3.5 rounded-2xl bg-primary hover:bg-primary-hover text-white font-extrabold shadow-lg shadow-primary/20 transition-all active:scale-95"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
};

export default SectionForm;
