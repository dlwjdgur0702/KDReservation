// main_view/src/components/user/reservation/ReservationFilterTab.jsx
import React from "react";

const ReservationFilterTab = ({ activeTab, onTabChange }) => {
    const tabs = [
        { key: "all", label: "전체", statuses: null },
        { key: "PAID", label: "결제완료", statuses: ["PAID"] },
        { key: "CANCELLED", label: "취소", statuses: ["CANCELLED"] },
        { key: "REFUNDED", label: "환불", statuses: ["REFUNDED"] },
    ];

    return (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {tabs.map((tab) => {
                const isActive = activeTab === tab.key;

                return (
                    <button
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

export default ReservationFilterTab;
