// src/components/common/button/OutlineButton.jsx
import Icons from "../../team/Icons";

const OutlineButton = ({ onClick, disabled, icon, title }) => {
    const IconComponent = Icons[icon];

    if (!IconComponent) {
        console.warn(`OutlineButton: 아이콘 "${icon}"을 찾을 수 없습니다.`);
        return (
            <button
                type="button"
                onClick={onClick}
                disabled={disabled}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-400 border border-dark-border rounded-lg hover:text-white hover:border-gray-500 hover:bg-white/5 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed">
                <span>{title}</span>
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-400 border border-dark-border rounded-lg hover:text-white hover:border-gray-500 hover:bg-white/5 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed">
            <IconComponent className="w-4 h-4" />
            <span>{title}</span>
        </button>
    );
};

export default OutlineButton;
