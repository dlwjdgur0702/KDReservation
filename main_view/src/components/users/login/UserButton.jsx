import React from "react";

const UserButton = ({
    children,
    type="button",
    onClick,
    disabled= false,
    className = "" //추가적인 스타일 확장이 필요할 때 대비

}) => {
    return(
        <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`w-full py-3 rounded-lg font-bold transition-all duration-200
        ${disabled
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-green-500 hover:bg-green-700 text-white active:scale-[0.98] shadow-md hover:shadow-lg"
        }
        ${className}`}>
            {children}
        </button>
    );
};
export default UserButton;