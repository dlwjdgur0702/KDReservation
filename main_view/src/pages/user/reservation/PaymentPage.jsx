import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserDefaultCard } from "@/components/common/card";

import { reservationApi } from '@/apis/reservation';
import { paymentApi } from '@/apis/payment';


// 아이콘 이미지 import
import KakaoPayIcon from '@/assets/payment_icon_yellow_large.png';
import TossLogoIcon from '@/assets/Toss_Logo_Simple.png';
import CreditCardIcon from '@/assets/free-icon-creadit-card-17383439.png'
import VirtualAccountIcon from '@/assets/free-icon-bank-account-3398016.png'


const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // SelectSeatPage에서 넘겨준 데이터를 사용합니다.
  const { selectedSeats, scheduleId, selectedSection, reservation, user } = location.state || { 
    selectedSeats: [], 
    scheduleId: '', 
    selectedSection: {}, 
    reservation: null,
    user: null 
  };

  const [userInfo, setUserInfo] = useState({ 
    name: user?.name || '', 
    phone: user?.phone || '', 
    email: user?.email || '' 
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  
  // 백엔드에서 생성된 예약 정보의 금액을 사용
  const [paymentData, setPaymentData] = useState({ 
    totalPrice: reservation?.total_amount || 0, 
    fee: 0, 
    discount: 0, 
    finalAmount: reservation?.total_amount || 0 
  });

  useEffect(() => {
    // 1. 먼저 로컬 스토리지에 저장된 (과거에 '정보 기억하기'를 체크한) 정보가 있는지 확인
    if (user) {
      setUserInfo({
        name: user.name || '',
        phone: user.phone || '', // null인 경우 빈 문자열 처리
        email: user.email || ''
      });
    }
    // 페이지 진입 시 체크박스는 무조건 해제 상태로 초기화합니다.
    setRememberMe(false);
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserInfo(prev => ({ ...prev, [name]: value }));
  };

  const handlePayment = async () => {
    try {
      const reservation = await reservationApi.createReservation({
        scheduleId: Number(scheduleId),
        seatIds: selectedSeats.map(s => s.id)
      });

      // 정보 기억하기 로직
      if (rememberMe) {
        localStorage.setItem('kd_reservation_user_info', JSON.stringify(userInfo));
      } else {
        localStorage.removeItem('kd_reservation_user_info');
      }

      if (paymentMethod === 'toss') {
        // ... (유지: 토스 결제 연동)
        if (!window.TossPayments) {
            alert('Toss SDK가 로드되지 않았습니다. 페이지를 새로고침 해주세요.');
            return;
        }
        
        const tossPayments = window.TossPayments("test_ck_XZYkKL4MrjoP6MJAqdJR80zJwlEW"); 
        
        tossPayments.requestPayment('카드', { 
          amount: paymentData.finalAmount,
          orderId: reservation.reservation_code,
          orderName: `${selectedSection?.name || '야구'} 좌석 예매`,
          successUrl: `${window.location.origin}/tickets/success?pay_method=toss`,
          failUrl: `${window.location.origin}/tickets/fail`,
          customerEmail: userInfo.email,
          customerName: userInfo.name,
        }).catch((err) => {
          if (err.code === 'USER_CANCEL') {
            console.log('사용자가 결제를 취소했습니다.');
          } else {
            console.error('토스 결제 오류:', err);
            alert(`결제 준비 중 오류가 발생했습니다: ${err.message}`);
          }
        });
        
      } else {
        // ... (유지: 포트원 결제 연동)
        const { IMP } = window;
        if (!IMP) {
          alert('포트원 SDK가 로드되지 않았습니다.');
          return;
        }

        IMP.init("imp19424728"); 
        
        const pgMapping = {
          card: 'html5_inicis', 
          kakao: 'kakaopay.TC0ONETIME', 
          vbank: 'html5_inicis',
        };

        IMP.request_pay({
          pg: pgMapping[paymentMethod],
          pay_method: paymentMethod === 'vbank' ? 'vbank' : 'card', 
          merchant_uid: reservation.reservation_code,
          name: `${selectedSection?.name || '야구'} 좌석 예매`,
          amount: paymentData.finalAmount,
          buyer_email: userInfo.email,
          buyer_name: userInfo.name,
          buyer_tel: userInfo.phone,
          vbank_due: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0].replace(/-/g, '') + '2359',
        }, async (rsp) => {
          if (rsp.success) {
            const successParams = {
              imp_uid: rsp.imp_uid,
              merchant_uid: rsp.merchant_uid,
              pay_method: paymentMethod,
              amount: paymentData.finalAmount,
            };

            if (paymentMethod === 'vbank') {
              successParams.vbank_num = rsp.vbank_num;
              successParams.vbank_name = rsp.vbank_name;
              successParams.vbank_holder = rsp.vbank_holder;
              successParams.vbank_date = rsp.vbank_date;
            }

            navigate('/tickets/success', { state: successParams });
          } else {
            alert(`결제 실패: ${rsp.error_msg}`);
          }
        });
      }
    } catch (error) {
      console.error(error);
      alert('예약 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f6f2] text-stone-900 p-4 pt-24 pb-20 lg:p-10 lg:pt-32">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-black italic tracking-tighter text-stone-800 uppercase">
            Payment <span className="text-[#4a7c59]">Checkout</span>
          </h1>
          <p className="text-stone-500 mt-2 font-medium">선택하신 좌석을 확인하고 결제를 진행해주세요.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* 좌측 메인 영역 (8컬럼) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 블록 1: 예매자 정보 */}
            <UserDefaultCard>
              <div className="p-2">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-[#4a7c59] rounded-full"></span>
                    예매자 정보
                  </h2>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        className="sr-only" 
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <div className={`w-10 h-5 rounded-full transition-colors ${rememberMe ? 'bg-[#4a7c59]' : 'bg-stone-300'}`}></div>
                      <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${rememberMe ? 'translate-x-5' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="text-xs font-bold text-stone-500 group-hover:text-stone-700 transition-colors">다음에도 이 정보 사용</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">이름</label>
                    <input 
                      type="text" 
                      name="name"
                      value={userInfo.name}
                      onChange={handleInputChange}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#4a7c59]/20 transition-all" 
                      placeholder="홍길동" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">휴대폰 번호</label>
                    <input 
                      type="text" 
                      name="phone"
                      value={userInfo.phone}
                      onChange={handleInputChange}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#4a7c59]/20 transition-all" 
                      placeholder="010-1234-5678" 
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">이메일 주소</label>
                    <input 
                      type="email" 
                      name="email"
                      value={userInfo.email}
                      onChange={handleInputChange}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#4a7c59]/20 transition-all" 
                      placeholder="user@example.com" 
                    />
                  </div>
                </div>
              </div>
            </UserDefaultCard>

            {/* 블록 2: 할인 수단 선택 */}
            <UserDefaultCard>
              <div className="p-2">
                <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-[#4a7c59] rounded-full"></span>
                  할인 수단 선택
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-stone-50 border border-stone-200 rounded-xl">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">쿠폰 사용</span>
                      <span className="text-xs text-stone-400">보유 쿠폰 : 0장</span>
                    </div>
                    <button className="px-4 py-2 bg-stone-200 text-stone-500 rounded-lg text-xs font-bold disabled:opacity-50" disabled>쿠폰 조회</button>
                  </div>
                  <div className="flex flex-col p-4 bg-stone-50 border border-stone-200 rounded-xl gap-4">
                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">포인트 사용</span>
                        <span className="text-xs text-stone-400">보유 포인트 : 0P</span>
                      </div>
                      <div className="flex gap-2">
                        <input type="text" className="w-24 text-right bg-white border border-stone-200 rounded px-3 py-1 text-sm outline-none" placeholder="0" />
                        <button className="px-4 py-1 bg-stone-800 text-white rounded text-xs font-bold">전액 사용</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </UserDefaultCard>

            {/* 블록 3: 결제 수단 선택 */}
            <UserDefaultCard>
              <div className="p-2">
                <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-[#4a7c59] rounded-full"></span>
                  결제 수단 선택
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { id: 'card', name: '신용카드', iconSrc: CreditCardIcon, iconClassName: "w-10 h-12"},
                    { id: 'kakao', name: '카카오페이', iconSrc: KakaoPayIcon, iconClassName: "w-12 h-12" },
                    { id: 'toss', name: '토스', iconSrc: TossLogoIcon, iconClassName: "w-24 h-12" },
                    { id: 'vbank', name: '가상 계좌', iconSrc: VirtualAccountIcon, iconClassName: "w-10 h-12" }
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2
                        ${paymentMethod === method.id 
                          ? 'border-[#4a7c59] bg-[#4a7c59]/5' 
                          : 'border-stone-100 bg-stone-50 hover:border-stone-200'}`}
                    >
                      {method.icon ? (
                        <span className="material-symbols-outlined text-stone-400">{method.icon}</span>
                      ) : method.iconSrc ? (
                        <img src={method.iconSrc} alt={method.name} className={`${method.iconClassName || "w-10 h-10"} object-contain`} />
                      ) : (
                        <div className={`w-10 h-10 rounded-md ${method.color}`}></div>
                      )}
                      <span className="text-xs font-bold tracking-tighter">{method.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </UserDefaultCard>
          </div>

          {/* 우측 사이드바: 최종 결제 정보 (4컬럼) */}
          <div className="lg:col-span-4 sticky top-32">
            <UserDefaultCard bgColor="bg-stone-900" textColor="text-white" borderColor="border-stone-800">
              <div className="p-2 space-y-8">
                <div>
                  <h3 className="text-xs font-black text-stone-500 uppercase tracking-[0.2em] mb-4 italic">Ticket Information</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{selectedSection?.name || '섹션 정보 없음'}</span>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {selectedSeats.map(s => (
                            <span key={s.id} className="text-[10px] bg-stone-800 px-2 py-0.5 rounded border border-stone-700">
                              {s.rowName}열 {s.seatNumber}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="text-sm font-black italic">{selectedSeats.length}매</span>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-stone-800 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-500 font-bold">주문 금액</span>
                    <span className="font-bold">{paymentData.totalPrice.toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-500 font-bold">할인 금액</span>
                    <span className="font-bold text-red-400">-{paymentData.discount.toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-500 font-bold">수수료</span>
                    <span className="font-bold">{paymentData.fee.toLocaleString()}원</span>
                  </div>
                </div>

                <div className="pt-8 border-t border-stone-800">
                  <div className="flex justify-between items-end mb-8">
                    <span className="text-xs font-black text-stone-500 uppercase italic tracking-widest">Total Pay</span>
                    <span className="text-3xl font-black text-[#c8e8d0] italic tracking-tighter">
                      {paymentData.finalAmount.toLocaleString()}<span className="text-sm ml-1 not-italic">원</span>
                    </span>
                  </div>
                  <button 
                    onClick={handlePayment}
                    className="w-full py-5 bg-[#4a7c59] hover:bg-[#3d664a] text-white rounded-2xl font-black text-base tracking-widest uppercase italic shadow-2xl transition-all active:scale-95"
                  >
                    결제하기
                  </button>
                </div>
              </div>
            </UserDefaultCard>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
