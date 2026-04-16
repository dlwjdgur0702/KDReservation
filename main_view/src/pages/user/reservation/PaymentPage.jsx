import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserDefaultCard } from "@/components/common/card";

import { reservationApi } from '@/apis/reservation';
import { paymentApi } from '@/apis/payment';


// 아이콘 이미지 import
import KakaoPayBtn from '@/assets/kakao_pay_btn.png';
import TossPayBtn from '@/assets/toss_pay_btn.png';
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
  const [paymentMethod, setPaymentMethod] = useState('card');
  
  // 백엔드에서 생성된 예약 정보의 금액을 사용
  const [paymentData, setPaymentData] = useState({ 
    totalPrice: reservation?.total_amount || 0, 
    fee: 0, 
    discount: 0, 
    finalAmount: reservation?.total_amount || 0 
  });

  useEffect(() => {
    if (user) {
      setUserInfo({
        name: user.name || '',
        phone: user.phone || '', // null인 경우 빈 문자열 처리
        email: user.email || ''
      });
    }
  }, [user]);

  const handlePayment = async () => {
    try {
      if (!reservation) {
        alert('예약 정보가 없습니다. 다시 시도해주세요.');
        return;
      }

      if (paymentMethod === 'toss') {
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
        if (!window.PortOne) {
          alert('포트원 SDK가 로드되지 않았습니다.');
          return;
        }

        const channelMapping = {
          card: 'channel-key-1601b4b9-3169-48c3-98d1-a0a193f90b1f', // 새로운 KG이니시스 V2 채널 키
          kakao: 'channel-key-1aec8dc9-a7f1-4dda-a59f-28501f15bad6', 
          vbank: 'channel-key-1601b4b9-3169-48c3-98d1-a0a193f90b1f', // 가상계좌도 동일 채널 사용
        };

        const paymentId = reservation.reservation_code;
        const isVbank = paymentMethod === 'vbank';

        const paymentConfig = {
          storeId: 'store-18959e9f-6d82-4b42-89c1-14b2fc880d85', 
          channelKey: channelMapping[paymentMethod],
          paymentId: paymentId,
          orderName: `${selectedSection?.name || '야구'} 좌석 예매`,
          totalAmount: paymentData.finalAmount,
          currency: 'CURRENCY_KRW',
          payMethod: paymentMethod === 'kakao' ? 'EASY_PAY' : (isVbank ? 'VIRTUAL_ACCOUNT' : 'CARD'),
          customer: {
            fullName: userInfo.name || '구매자',
            phoneNumber: userInfo.phone || '010-0000-0000', 
            email: userInfo.email || 'test@example.com',
          },
        };

        // 가상계좌일 경우 필수 파라미터 추가
        if (isVbank) {
          paymentConfig.virtualAccount = {
            accountExpiry: {
              dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24시간 후 만료
            }
          };
        }

        const response = await window.PortOne.requestPayment(paymentConfig);

        if (response.code != null) {
          // 결제 실패 시
          alert(`결제 실패: ${response.message}`);
          return;
        }

        // 결제 성공 시 Success 페이지로 이동
        const successUrl = `${window.location.origin}/tickets/success?impuid=${response.paymentId}&merchantuid=${reservation.reservation_code}&pay_method=${paymentMethod}`;
        window.location.replace(successUrl);
      }
    } catch (error) {
      console.error("결제 처리 중 오류 발생:", error);
      alert('결제 준비 중 오류가 발생했습니다. 다시 시도해주세요.');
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
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">이름</label>
                    <input 
                      type="text" 
                      value={userInfo.name}
                      readOnly
                      className="w-full bg-stone-100 border border-stone-200 rounded-xl px-4 py-3 text-stone-500 cursor-not-allowed outline-none font-medium" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">휴대폰 번호</label>
                    <input 
                      type="text" 
                      value={userInfo.phone || '정보 없음'}
                      readOnly
                      className="w-full bg-stone-100 border border-stone-200 rounded-xl px-4 py-3 text-stone-500 cursor-not-allowed outline-none font-medium" 
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">이메일 주소</label>
                    <input 
                      type="email" 
                      value={userInfo.email}
                      readOnly
                      className="w-full bg-stone-100 border border-stone-200 rounded-xl px-4 py-3 text-stone-500 cursor-not-allowed outline-none font-medium" 
                    />
                  </div>
                </div>
                <p className="mt-4 text-[11px] text-stone-400 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">info</span>
                  예매자 정보 변경은 마이페이지의 회원정보 수정에서 가능합니다.
                </p>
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
                    { id: 'kakao', name: '카카오페이', iconSrc: KakaoPayBtn, iconClassName: "w-12 h-12" },
                    { id: 'toss', name: '토스', iconSrc: TossPayBtn, iconClassName: "w-24 h-12" },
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
                      {/* 아이콘 영역: 고정 높이 내에서 중앙 정렬 */}
                      <div className="w-full h-20 flex items-center justify-center mb-2">
                        <img 
                          src={method.iconSrc} 
                          alt={method.name} 
                          className={`${method.iconClassName} object-contain`} 
                        />
                      </div>
                      
                      {/* 텍스트 영역: mt-auto로 항상 버튼 하단 동일 위치에 고정 */}
                      <div className="mt-auto">
                        <span className="text-xs font-bold tracking-tighter text-stone-700">{method.name}</span>
                      </div>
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
