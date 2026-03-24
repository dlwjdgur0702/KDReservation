// main_view/src/components/common/toggle/ToggleSwitch.jsx
import { useState } from "react";

const ToggleSwitch = ({ checked = false, onChange, disabled = false }) => {
    const [isToggling, setIsToggling] = useState(false);

    const handleChange = async (e) => {
        if (disabled || isToggling) return;

        setIsToggling(true);
        try {
            await onChange(e);
        } finally {
            setTimeout(() => setIsToggling(false), 200);
        }
    };

    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            disabled={disabled || isToggling}
            onClick={handleChange}
            className={`
                relative inline-flex h-7 w-13 items-center rounded-full
                transition-all duration-300 ease-in-out
                focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-dark-bg
                ${checked
                    ? 'bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/30'
                    : 'bg-gray-700/50 border border-gray-600'
                }
                ${(disabled || isToggling) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105'}
            `}
            style={{ width: '52px' }}
        >
            {/* 활성 상태 표시 */}
            {checked && (
                <span className="absolute left-2 text-xs font-bold text-white/90 text-shadow-sm">
                    ON
                </span>
            )}
            <span
                className={`
                    inline-block h-5 w-5 transform rounded-full bg-white shadow-lg
                    transition-all duration-300 ease-in-out
                    ${checked ? 'translate-x-6' : 'translate-x-1'}
                `}
            />
        </button>
    );
};

export default ToggleSwitch;
