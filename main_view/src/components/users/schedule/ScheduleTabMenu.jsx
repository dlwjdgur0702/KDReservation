// src/components/users/schedule/ScheduleTabMenu.jsx
import React from "react";

const ScheduleTabMenu = ({ tabs, activeTab, onTabChange }) => {
    const getTabStyles = (isActive) => {
        const base = "flex items-center gap-2 px-5 py-3 transition-all whitespace-nowrap rounded-lg";
        const active = "bg-white text-[#4a7c59] font-bold shadow-sm";
        const inactive = "text-stone-600 font-medium hover:text-[#4a7c59] hover:bg-white/50";
        return `${base} ${isActive ? active : inactive}`;
    };

    return (
        <nav
            className="border-b border-stone-200 bg-[#faf6f0] sticky top-20 z-40 shadow-sm"
            role="tablist"
        >
            <div className="max-w-7xl mx-auto px-6 py-2">
                <div className="flex overflow-x-auto scrollbar-hide gap-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={getTabStyles(tab.id === activeTab)}
                            aria-selected={tab.id === activeTab}
                            role="tab"
                            tabIndex={tab.id === activeTab ? 0 : -1}
                        >
                            <tab.icon className="w-5 h-5" />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default ScheduleTabMenu;
