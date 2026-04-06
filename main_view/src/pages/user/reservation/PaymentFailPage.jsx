import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UserDefaultCard } from "@/components/common/card";

const PaymentFailPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const message = searchParams.get('message') || '결제 진행 중 오류가 발생했습니다.';
  const code = searchParams.get('code') || 'UNKNOWN_ERROR';

  return (
    <div className="min-h-screen bg-[#f8f6f2] p-4 pt-24 pb-20 lg:p-10 lg:pt-32 flex items-center justify-center font-body-kr">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-4xl text-red-500">priority_high</span>
          </div>
          <h1 className="text-3xl font-black italic tracking-tighter text-stone-800 uppercase">
            Payment <span className="text-red-500">Failed</span>
          </h1>
          <p className="text-stone-500 mt-2 font-medium italic uppercase tracking-widest text-[10px]">결제 처리에 실패하였습니다</p>
        </div>

        <UserDefaultCard>
          <div className="p-4 text-center space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-bold text-stone-800">{message}</p>
              <p className="text-xs text-stone-400 font-mono">Error Code: {code}</p>
            </div>
            
            <div className="pt-4 space-y-3">
              <button 
                onClick={() => navigate(-1)}
                className="w-full py-4 bg-stone-900 text-white rounded-2xl font-black text-xs tracking-widest uppercase italic hover:bg-stone-800 transition-all active:scale-95"
              >
                Try Again
              </button>
              <button 
                onClick={() => navigate('/')}
                className="w-full py-4 bg-white border border-stone-200 text-stone-500 rounded-2xl font-black text-xs tracking-widest uppercase italic hover:bg-stone-50 transition-all"
              >
                Go to Main
              </button>
            </div>
          </div>
        </UserDefaultCard>
      </div>
    </div>
  );
};

export default PaymentFailPage;
