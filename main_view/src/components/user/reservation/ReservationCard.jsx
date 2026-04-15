// main_view/src/components/user/reservation/ReservationCard.jsx
import React, { useCallback } from "react";
import PropTypes from "prop-types";

const ReservationCard = ({ reservation, onClick, className = "" }) => {
    if (!reservation) return null;

    const getStatusBadge = (status) => {
        const styles = {
            pending: "bg-amber-50 text-amber-700 border-amber-200",
            paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
            cancelled: "bg-gray-100 text-gray-600 border-gray-200",
            refunded: "bg-red-50 text-red-700 border-red-200",
            expired: "bg-orange-50 text-orange-700 border-orange-200",
            failed: "bg-rose-50 text-rose-700 border-rose-200",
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
                className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold border ${style}`}
            >
                {label}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        const now = new Date();
        const isPast = date < now;

        return (
            <span className={isPast ? "text-gray-400" : "text-gray-700"}>
                {date.toLocaleString("ko-KR", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    weekday: "short",
                })}
            </span>
        );
    };

    const formatAmount = (amount) => {
        return new Intl.NumberFormat("ko-KR").format(amount);
    };

    const handleClick = useCallback(() => {
        if (onClick) {
            onClick(reservation);
        }
    }, [onClick, reservation]);

    const isClickable = !!onClick;

    return (
        <div
            className={`group relative bg-white border border-gray-200 rounded-2xl p-5 transition-all duration-200 shadow-sm ${
                isClickable
                    ? "cursor-pointer hover:bg-gray-50 hover:border-gray-300 hover:shadow-md hover:shadow-gray-200/50 active:scale-[0.99]"
                    : ""
            } ${className}`}
            onClick={handleClick}
            role={isClickable ? "button" : "article"}
            tabIndex={isClickable ? 0 : undefined}
            aria-label={`${reservation.matchTitle} 예약 상세보기`}
            onKeyDown={
                isClickable
                    ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleClick();
                          }
                      }
                    : undefined
            }
        >
            <div className="flex justify-between items-start gap-4">
                {/* 경기 정보 */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 truncate group-hover:text-cyan-600 transition-colors">
                        {reservation.matchTitle}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <svg
                            className="w-4 h-4 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                            />
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                        </svg>
                        <span className="text-gray-600">{reservation.stadium}</span>
                        <span className="text-gray-300">•</span>
                        <svg
                            className="w-4 h-4 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                        </svg>
                        <span>{formatDate(reservation.matchTime)}</span>
                    </div>
                </div>

                {/* 상태 배지 */}
                <div className="shrink-0">{getStatusBadge(reservation.status)}</div>
            </div>

            {/* 하단 정보 */}
            <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs font-medium">좌석</span>
                        <span className="text-gray-900 font-semibold">
                            {reservation.seatCount}매
                        </span>
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs font-medium">금액</span>
                        <span className="text-gray-900 font-semibold">
                            {formatAmount(reservation.totalAmount)}
                            <span className="text-gray-400 text-xs font-normal ml-0.5">원</span>
                        </span>
                    </div>
                    {reservation.payMethod && (
                        <div className="flex flex-col gap-1">
                            <span className="text-gray-500 text-xs font-medium">결제수단</span>
                            <span className="text-gray-700">
                                {reservation.payMethod}
                            </span>
                        </div>
                    )}
                    <div className="flex flex-col gap-1">
                        <span className="text-gray-500 text-xs font-medium">예약코드</span>
                        <span className="text-gray-600 font-mono text-xs tracking-wider">
                            {reservation.reservationCode}
                        </span>
                    </div>
                </div>
            </div>

            {/* 클릭 가능 표시 (오른쪽 화살표) */}
            {isClickable && (
                <div className="absolute top-1/2 -translate-y-1/2 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg
                        className="w-5 h-5 text-gray-400 group-hover:text-cyan-500 transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                        />
                    </svg>
                </div>
            )}
        </div>
    );
};

ReservationCard.propTypes = {
    reservation: PropTypes.object.isRequired,
    onClick: PropTypes.func,
    className: PropTypes.string,
};

export default ReservationCard;
