import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { reservationApi } from '@/apis/reservation';
import { UserDefaultCard } from "@/components/common/card";
import { useLoginStore } from '@/store/login';
import { getDetailSchedule } from '@/apis/schedule';

const PaymentSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reservationData, setReservationData] = useState(null);
  const { user } = useLoginStore();
  const [matchData, setMatchData] = useState(null);
  const isFetched = useRef(false);

  // 토스(paymentKey, orderId)와 포트원(imp_uid, merchant_uid, impuid, merchantuid) 파라미터 대응
  const paymentKey = searchParams.get('paymentKey') || searchParams.get('imp_uid') || searchParams.get('impuid');
  const orderId = searchParams.get('orderId') || searchParams.get('merchant_uid') || searchParams.get('merchantuid');

  // imp_uid 또는 impuid가 있으면 무조건 portone, 아니면 전달받은 값 또는 toss
  const rawPayMethod = searchParams.get('pay_method');
  const isPortone = searchParams.get('imp_uid') || searchParams.get('impuid');
  const payMethod = isPortone ? 'portone' : (rawPayMethod || 'toss');
  
  // URL 파라미터에 없으면 스토어의 유저 정보를 사용
  const userId = searchParams.get('user_id') || searchParams.get('userId') || user?.id;


  useEffect(() => {
    const verifyAndFetch = async () => {
      if (isFetched.current) return;
      isFetched.current = true;

      try {
        setLoading(true);
        // 1. 백엔드 결제 검증 및 확정 호출
        const confirmed = await reservationApi.confirmPaymentByCode(orderId, paymentKey, payMethod, userId);
        // console.log("백엔드 응답 데이터 확인:", confirmed);
        
        const scheduleId = confirmed?.matchSchedule?.id;
        // console.log("추출된 스케줄 ID:", scheduleId);

        if (scheduleId) {
          const matchDetail = await getDetailSchedule(scheduleId);
          setMatchData(matchDetail);
          setReservationData(confirmed);
        } else {
          console.error("ID 추출 실패. 현재 데이터 구조:", confirmed);
          throw new Error("Match Schedule ID not found");
        }

      } catch (error) {
        console.error(error);
        // 실패 시 상세 메시지와 함께 알림을 띄우고 메인으로 이동
        alert('결제 검증에 실패하였습니다. 예약 내역을 확인해 주세요.');
        // navigate('/');
      } finally {
        setLoading(false);
      }
    };

    if (paymentKey && orderId) {
      verifyAndFetch();
    } else {
      // 파라미터가 없으면 메인으로
      navigate('/');
    }
  }, [paymentKey, orderId, payMethod, navigate, userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f6f2] flex items-center justify-center font-body-kr">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#4a7c59] border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-xl font-bold text-stone-800 uppercase tracking-tighter italic">Verifying Payment...</h2>
          <p className="text-stone-400 text-xs mt-2 uppercase tracking-widest font-bold">Please wait a moment</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false };
    return new Date(dateString).toLocaleString('ko-KR', options).replace(/\./g, '.').toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#f8f6f2] p-4 pt-24 pb-20 lg:p-10 lg:pt-32 font-body-kr">
      <div className="max-w-3xl mx-auto">
        {/* 성공 축하 헤더 */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-[#4a7c59] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#4a7c59]/20">
            <span className="material-symbols-outlined text-4xl text-white">check</span>
          </div>
          <h1 className="text-4xl font-black italic tracking-tighter text-stone-800 uppercase">
            결제 <span className="text-[#4a7c59]">완료!</span>
          </h1>
          <p className="text-stone-500 mt-2 font-medium italic uppercase tracking-widest text-[10px]">결제가 성공적으로 완료되었습니다</p>
        </div>

        {/* 상세 정보 카드 */}
        <UserDefaultCard>
          <div className="p-4 space-y-8">
            {/* 경기 정보 */}
            <div className="flex justify-between items-start pb-6 border-b border-stone-100">
              <div className="space-y-1">
                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest italic">경기 정보</span>
                <h3 className="text-xl font-bold text-stone-800 italic">
                  {matchData.match.homeTeam.name}
                  <span className="text-stone-300 text-sm not-italic px-1">vs</span>
                  {matchData.match.awayTeam.name}
                </h3>
                <p className="text-sm text-stone-500 font-medium tracking-tight uppercase">
                  {formatDate(matchData.matchDate)} | {matchData.match.stadium.name}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest italic">예약 번호</span>
                <p className="text-sm font-mono font-bold text-[#4a7c59] tracking-tighter">{reservationData?.reservation_code}</p>
              </div>
            </div>

            {/* 좌석 정보 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest italic">선택한 좌석</span>
                <p className="text-base font-bold text-stone-800 uppercase italic">
                  {reservationData?.seatNames?.join(', ') || '좌석 정보 로딩 중...'}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest italic">결제 금액</span>
                <p className="text-xl font-black text-[#4a7c59] italic tracking-tighter">
                  {reservationData?.total_amount?.toLocaleString()}원
                </p>
              </div>
            </div>

            {/* 하단 버튼 */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <button
                onClick={() => navigate('/')}
                className="py-4 bg-white border-2 border-stone-200 text-stone-600 rounded-2xl font-black text-xs tracking-widest uppercase italic hover:bg-stone-50 transition-all active:scale-95"
              >
                메인 페이지로 이동
              </button>
              <button
                onClick={() => navigate('/my/reservation')}
                className="py-4 bg-stone-900 text-white rounded-2xl font-black text-xs tracking-widest uppercase italic hover:bg-stone-800 transition-all shadow-xl active:scale-95"
              >
                마이 페이지로 이동
              </button>
            </div>
          </div>
        </UserDefaultCard>

        <p className="text-center mt-10 text-[10px] text-stone-400 font-bold uppercase tracking-widest italic">
          ※ 예매 및 결제한 티켓 정보는 마이 페이지에서 확인하실 수 있습니다.
        </p>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
