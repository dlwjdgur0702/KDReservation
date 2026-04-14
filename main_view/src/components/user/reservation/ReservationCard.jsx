// main_view/src/components/user/reservation/ReservationCard.jsx
import React from "react";

const ReservationCard = ({ reservation }) => {
    if (!reservation) return null;

    const getStatusBadge = (status) => {
        const styles = {
            pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
            paid: "bg-green-500/10 text-green-500 border-green-500/20",
            cancelled: "bg-gray-500/10 text-gray-500 border-gray-500/20",
            refunded: "bg-red-500/10 text-red-500 border-red-500/20",
            expired: "bg-orange-500/10 text-orange-500 border-orange-500/20",
            failed: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        };

        const labels = {
            pending: "결제대기",
            paid: "결제완료",
            cancelled: "취소완료",
            refunded: "환불완료",
            expired: "기간만료",
            failed: "결제실패",
        };

        const style = styles[status] || styles.pending;
        const label = labels[status] || status;

        return (
            <span
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${style}`}
            >
                {label}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleString("ko-KR", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatAmount = (amount) => {
        return new Intl.NumberFormat("ko-KR").format(amount);
    };

    return (
        <div className="bg-dark-surface/40 border border-dark-border/50 rounded-2xl p-5 hover:bg-white/[0.03] transition-all duration-200">
            <div className="flex justify-between items-start gap-4">
                {/* 경기 정보 */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1 truncate">
                        {reservation.matchTitle}
                    </h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-400">
                        <span>{reservation.stadium}</span>
                        <span>|</span>
                        <span>{formatDate(reservation.matchTime)}</span>
                    </div>
                </div>

                {/* 상태 배지 */}
                {getStatusBadge(reservation.status)}
            </div>

            {/* 하단 정보 */}
            <div className="mt-4 pt-4 border-t border-dark-border/30">
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-gray-500">좌석</span>
                        <span className="text-white font-medium">
                            {reservation.seatCount}매
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-gray-500">금액</span>
                        <span className="text-white font-medium">
                            {formatAmount(reservation.totalAmount)}원
                        </span>
                    </div>
                    {reservation.payMethod && (
                        <div className="flex items-center 배gap-2">
                            <span className="text-gray-500">결제수단</span>
                            <span className="text-gray-300">{reservation.payMethod}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-2">
                        <span className="text-gray-500">예약코드</span>
                        <span className="text-gray-300 font-mono text-xs">
                            {reservation.reservationCode}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReservationCard;
