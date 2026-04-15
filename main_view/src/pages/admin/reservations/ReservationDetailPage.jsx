import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { reservationApi } from '@/apis/reservation';
import { paymentApi } from '@/apis/payment';

const ReservationDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [reservation, setReservation] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchDetail = async () => {
        try {
            const data = await reservationApi.getReservationById(id);
            setReservation(data);
        } catch (err) {
            console.error("상세 정보 조회 실패:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetail();
    }, [id]);

    const handleRefund = async () => {
        if (!window.confirm("정말로 이 예약을 환불 처리하시겠습니까?")) return;

        try {
            setLoading(true);
            await paymentApi.refundReservation(id, reservation.userId);
            toast.success("환불이 완료되었습니다.");
            await fetchDetail();
        } catch (err) {
            console.error("환불 실패:", err);
            toast.error(err.response?.data?.message || "환불 처리 중 오류가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-white">로딩 중...</div>;
    if (!reservation) return <div className="p-10 text-white">데이터를 찾을 수 없습니다.</div>;

    return (
        <div className="p-8 max-w-5xl mx-auto min-h-screen bg-gray-900">
            <button 
                onClick={() => navigate(-1)} 
                className="mb-6 px-4 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all"
            >
                ← 목록으로 돌아가기
            </button>
            
            <h1 className="text-3xl font-bold text-white mb-8">예약 상세 정보</h1>
            
            {/* 예약 정보 카드 */}
            <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 shadow-xl">
                <h2 className="text-xl font-semibold text-white mb-6 border-b border-gray-600 pb-4">예약 상세</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">예약번호</p>
                        <p className="text-lg font-mono text-blue-400">{reservation.reservationCode}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">경기 제목</p>
                        <p className="text-lg text-white">{reservation.matchTitle} </p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">경기 일자</p>
                        <p className="text-lg text-white">{reservation.matchTime ? new Date(reservation.matchTime).toLocaleString() : '-'}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">예약된 좌석</p>
                        <p className="text-lg text-white font-semibold text-blue-300">{reservation.seats || '-'}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">좌석 매수</p>
                        <p className="text-lg text-white">{reservation.seatCount || 0} 매</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">총 결제 금액</p>
                        <p className="text-lg font-bold text-white">{(reservation.totalAmount || 0).toLocaleString()} 원</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">예약 상태</p>
                        <p className="text-lg text-white">
                            {{
                                pending: "결제대기",
                                paid: "결제완료",
                                refunded: "환불완료",
                                cancelled: "취소완료",
                                expired: "기간만료",
                                failed: "결제실패"
                            }[reservation.status] || reservation.status.toUpperCase()}
                        </p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-400">예약 일시</p>
                        <p className="text-lg text-white">{reservation.createdAt ? new Date(reservation.createdAt).toLocaleString() : '-'}</p>
                    </div>
                </div>
            </div>

            {/* 결제 정보 카드 */}
            {reservation.status === 'paid' && (
                <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 mt-8 shadow-xl">
                    <div className="flex justify-between items-center mb-6 border-b border-gray-600 pb-4">
                        <h2 className="text-xl font-semibold text-white">결제 내역</h2>
                        <button 
                            onClick={handleRefund}
                            className="px-6 py-2 bg-red-900/30 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-900/50 transition-all font-bold text-sm"
                        >
                            환불
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                        <div className="space-y-1">
                            <p className="text-sm text-gray-400">결제 승인 번호</p>
                            <p className="text-lg font-mono text-green-400">{reservation.paymentCode || '정보 없음'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm text-gray-400">결제 수단</p>
                            <p className="text-lg text-white">{reservation.payMethod || '정보 없음'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm text-gray-400">예매자 이름</p>
                            <p className="text-lg text-white">{reservation.userName || '정보 없음'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm text-gray-400">예약자 이메일</p>
                            <p className="text-lg text-white">{reservation.userEmail}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm text-gray-400">예약자 전화번호</p>
                            <p className="text-lg text-white">{reservation.userPhone}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm text-gray-400">결제 일시</p>
                            <p className="text-lg text-white">{reservation.paidAt ? new Date(reservation.paidAt).toLocaleString() : '-'}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReservationDetailPage;
