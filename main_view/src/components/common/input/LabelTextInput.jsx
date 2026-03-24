const LabelTextInput = ({
    label,
    type = "text",
    value,
    onChange,
    placeholder,
    required = false,
    error,
    disabled,
    className = "",
    ...rest
}) => {
    const inputType =
        type === "number" ||
            type === "email" ||
            type === "tel" ||
            type === "date"
            ? type
            : "text";

    return (
        <div>
            {label != null && (
                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    {label}
                    {required && <span className="text-primary">*</span>}
                </label>
            )}
            <input
                type={inputType}
                disabled={disabled} // 👈 이 줄 추가!!
                {...(value !== undefined && onChange ? { value, onChange } : {})}
                placeholder={placeholder}
                className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white placeholder-gray-500 focus:ring-2 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed ${error
                        ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                        : "border-dark-border focus:border-primary focus:ring-primary/20"
                    } ${className}`}
                {...rest}
            />
            {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
        </div>
    );
};

export default LabelTextInput;
