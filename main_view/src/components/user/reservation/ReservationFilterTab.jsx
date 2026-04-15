// main_view/src/components/user/reservation/ReservationFilterTab.jsx
import React, { useCallback } from "react";
import PropTypes from "prop-types";

const TAB_KEYS = {
    ALL: "all",
    PAID: "PAID",
    CANCELLED: "CANCELLED",
    REFUNDED: "REFUNDED",
};

const tabs = [
    { key: TAB_KEYS.ALL, label: "전체", statuses: null },
    { key: TAB_KEYS.PAID, label: "결제완료", statuses: ["paid"] },
    { key: TAB_KEYS.CANCELLED, label: "취소", statuses: ["cancelled"] },
    { key: TAB_KEYS.REFUNDED, label: "환불", statuses: ["refunded"] },
];

const ReservationFilterTab = ({ activeTab, onTabChange }) => {
    const handleKeyDown = useCallback(
        (e, tabKey, statuses) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onTabChange(tabKey, statuses);
            }
        },
        [onTabChange]
    );

    return (
        <div
            role="tablist"
            aria-label="예약 내역 필터"
            className="flex gap-2 mb-6 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-hide"
        >
            {tabs.map((tab) => {
                const isActive = activeTab === tab.key;

                return (
                    <button
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`${tab.label} 예약 내역 보기`}
                        tabIndex={isActive ? 0 : -1}
                        key={tab.key}
                        onClick={() => onTabChange(tab.key, tab.statuses)}
                        onKeyDown={(e) => handleKeyDown(e, tab.key, tab.statuses)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer select-none ${
                            isActive
                                ? "bg-primary text-white shadow-lg shadow-primary/30 ring-2 ring-primary/20"
                                : "text-gray-400 bg-white/5 border border-dark-border/30 hover:bg-white/10 hover:border-dark-border/50 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:bg-white/10"
                        }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};

ReservationFilterTab.propTypes = {
    activeTab: PropTypes.string.isRequired,
    onTabChange: PropTypes.func.isRequired,
};

export default ReservationFilterTab;
