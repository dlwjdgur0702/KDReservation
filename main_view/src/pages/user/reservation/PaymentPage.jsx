import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserDefaultCard } from "@/components/common/card";

import { reservationApi } from '@/apis/reservation';

// 아이콘 이미지 import
import KakaoPayIcon from '@/assets/payment_icon_yellow_large.png';
import TossLogoIcon from '@/assets/Toss_Logo_Simple.png';
import CreditCardIcon from '@/assets/free-icon-creadit-card-17383439.png'
import VirtualAccountIcon from '@/assets/free-icon-bank-account-3398016.png'


const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { selectedSeats, scheduleId, selectedSection } = location.state || { selectedSeats: [], scheduleId: '', selectedSection: {} };

  // 예매자 정보 상태 및 정보 기억 체크박스 상태
  const [userInfo, setUserInfo] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const [rememberMe, setRememberMe] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('card');
  const totalPrice = selectedSeats.length * 15000;
  const fee = selectedSeats.length * 1000; 
  const [discount, setDiscount] = useState(0);

  // 컴포넌트 마운트 시 저장된 정보 불러오기
  useEffect(() => {
    const savedInfo = localStorage.getItem('kd_reservation_user_info');
    if (savedInfo) {
      const parsedInfo = JSON.parse(savedInfo);
      setUserInfo(parsedInfo);
      setRememberMe(true);
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserInfo(prev => ({ ...prev, [name]: value }));
  };

  const handlePayment = async () => {
    try {
      // 1. 백엔드 예약 생성을 주석 처리하여 500 에러 우회 (결제창 테스트를 위함)
      /*
      const reservation = await reservationApi.createReservation({
        scheduleId: Number(scheduleId),
        seatIds: selectedSeats.map(s => s.id)
      });
      */

      // --- 테스트용 가상 예약 데이터 ---
      const reservation = {
        reservation_code: `REV-${Date.now()}`, // 주문번호 (중복되면 포트원에서 에러날 수 있음)
        status: 'PENDING'
      };

      // 정보 기억하기 로직
      if (rememberMe) {
        localStorage.setItem('kd_reservation_user_info', JSON.stringify(userInfo));
      } else {
        localStorage.removeItem('kd_reservation_user_info');
      }

      if (paymentMethod === 'toss') {
        // --- [토스 페이먼츠 직접 연동] ---
        // 사용자 요청에 따라 토스 관련 코드는 주석 처리합니다.
        
        if (!window.TossPayments) {
            alert('Toss SDK가 로드되지 않았습니다. 페이지를 새로고침 해주세요.');
            return;
        }
        
        // 토스 공식 문서 제공 최신 샌드박스 키 (test_ck_oaL9z0Pj8qrx7E25974rEqYv81dz)
        const tossPayments = window.TossPayments("test_ck_XZYkKL4MrjoP6MJAqdJR80zJwlEW"); 
        
        tossPayments.requestPayment('카드', { 
          amount: totalPrice + fee - discount,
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
            // --- 테스트용 우회 로직 ---
            alert(`결제 준비 중 오류가 발생했습니다: ${err.message}`);
          }
        });
        
      } else {
        // --- [포트원(아임포트) 연동] ---
        const { IMP } = window;
        if (!IMP) {
          alert('포트원 SDK가 로드되지 않았습니다.');
          return;
        }

        IMP.init("imp19424728"); 
        
        const pgMapping = {
          card: 'html5_inicis', // 이니시스 테스트 (결제 후 자동 취소됨)
          kakao: 'kakaopay.TC0ONETIME', // 카카오페이 테스트
          vbank: 'html5_inicis', // 이니시스 가상계좌 (예시)
        };

        IMP.request_pay({
          pg: pgMapping[paymentMethod],
          pay_method: paymentMethod === 'vbank' ? 'vbank' : 'card', // 가상계좌 선택 시 pay_method를 'vbank'로 설정
          merchant_uid: reservation.reservation_code,
          name: `${selectedSection?.name || '야구'} 좌석 예매`,
          amount: totalPrice + fee - discount,
          buyer_email: userInfo.email,
          buyer_name: userInfo.name,
          buyer_tel: userInfo.phone,
          vbank_due: '202604102359',
        }, async (rsp) => {
          if (rsp.success) {
            console.log("발급 계좌:", rsp.vbank_num);
            const successParams = {
              imp_uid: rsp.imp_uid,
              merchant_uid: rsp.merchant_uid,
              pay_method: paymentMethod,
              amount: totalPrice + fee - discount, // 실제 결제 금액
            };

            // 가상 계좌인 경우 추가 정보 포함
            if (paymentMethod === 'vbank') {
              successParams.vbank_num = rsp.vbank_num;
              successParams.vbank_name = rsp.vbank_name;
              successParams.vbank_holder = rsp.vbank_holder;
              successParams.vbank_date = rsp.vbank_date; // 입금 마감 시간 (Unix timestamp)
            }

            // navigate의 state로 전달 (URL이 너무 길어지는 것을 방지)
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
                        <span className="text-xs text-stone-400">보유 포인트 : 2,400P</span>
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
                        <span className="text-sm font-bold">{selectedSection?.name || '내야 응원석'}</span>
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
                    <span className="font-bold">{totalPrice.toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-500 font-bold">할인 금액</span>
                    <span className="font-bold text-red-400">-{discount.toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-500 font-bold">수수료</span>
                    <span className="font-bold">{fee.toLocaleString()}원</span>
                  </div>
                </div>

                <div className="pt-8 border-t border-stone-800">
                  <div className="flex justify-between items-end mb-8">
                    <span className="text-xs font-black text-stone-500 uppercase italic tracking-widest">Total Pay</span>
                    <span className="text-3xl font-black text-[#c8e8d0] italic tracking-tighter">
                      {(totalPrice + fee - discount).toLocaleString()}<span className="text-sm ml-1 not-italic">원</span>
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
