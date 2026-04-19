import React, { useState } from "react";

const InputFieldBox = ({
    label,
    id,
    type = "text",
    name,
    value,
    onChange,
    placeholder,
    error, //에러메세지(문자열)
    icon,
    readOnly
}) => {

    //비번 보기/숨기기 상태 관리
    const [showPassword, setShowPassword] = useState(false);

    //에러 여부에 따른 스타일 분기
    const inputType = type === 'password' && showPassword ? 'text' : type;

    return (
        <div className="mt-5 text-left">
            {/* 라벨: id를 통해 input과 연결 */}
            {label && (
                <label htmlFor={id} className="block text-sm font-bold mb-2 text-gray-700">
                    {label}
                </label>
            )}

            <div className="relative group">
                {/* 왼쪽 아이콘 영역 : icon이 있을 때만 렌더링*/}
                {icon && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors">
                        {icon}
                    </div>
                )}
                <input
                    id={id}
                    name={name}
                    type={inputType}
                    value={value || ""}
                    onChange={onChange}
                    readOnly={readOnly}
                    placeholder={placeholder}
                    className={`w-full px-4 py-3 rounded-lg bg-slate-100 border-2 outline-none transition-all 
            ${icon ? 'pl-11 pr-4' : 'px-4'}
            ${readOnly ? 'cursor-not-allowed text-gray-500' : ''}
            ${error ? 'border-red-500' : 'border-transparent focus:ring-2 focus:ring-green-400'}`}>
                </input>

                {/* 타입이 password일 때만 보기/숨기기 버튼 표시 */}
                {type === 'password' && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-green-700 hover:text-green-900 transition-colors"
                    >
                        {showPassword ? "숨기기" : "보기"}
                    </button>
                )}
            </div>
            {error && <p className="mt-1.5 text-xs text-red-700 font-semibold">{error}</p>}
        </div>
    );
};

export default InputFieldBox;