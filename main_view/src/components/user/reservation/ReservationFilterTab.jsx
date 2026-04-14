// main_view/src/components/user/reservation/ReservationFilterTab.jsx
import React from "react";
import PropTypes from "prop-types";

const TAB_KEYS = {
    ALL: "all",
    PAID: "PAID",
    CANCELLED: "CANCELLED",
    REFUNDED: "REFUNDED",
};

const tabs = [
    { key: TAB_KEYS.ALL, label: "전체", statuses: null },
    { key: TAB_KEYS.PAID, label: "결제완료", statuses: ["PAID"] },
    { key: TAB_KEYS.CANCELLED, label: "취소", statuses: ["CANCELLED"] },
    { key: TAB_KEYS.REFUNDED, label: "환불", statuses: ["REFUNDED"] },
];

const ReservationFilterTab = ({ activeTab, onTabChange }) => {
    return (
        <div role="tablist" className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {tabs.map((tab) => {
                const isActive = activeTab === tab.key;

                return (
                    <button
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={isActive ? 0 : -1}
                        key={tab.key}
                        onClick={() => onTabChange(tab.key, tab.statuses)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                            isActive
                                ? "bg-primary text-white shadow-lg shadow-primary/30 ring-2 ring-primary/20"
                                : "text-gray-400 hover:bg-white/5 border border-transparent hover:border-dark-border/50"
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
