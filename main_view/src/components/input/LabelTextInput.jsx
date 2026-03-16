

const LabelTextInput = ({label, value, onChange, placeholder, required = false}) => {
    return (
        <div>
            {label != null ?<label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                {label}
                {required ? <span className="text-primary">*</span> : <></>}
            </label> : <></>}
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e)}
                placeholder={placeholder}
                className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
        </div>
    )
}

export default LabelTextInput