import Icons from "../team/Icons"

const OutlineButton = ({onClick, disabled, icon, title}) => {
    const IconComponent = Icons[icon]
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="flex items-center gap-2 px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <IconComponent />
            <span>{title}</span>
        </button>
    )
}

export default OutlineButton