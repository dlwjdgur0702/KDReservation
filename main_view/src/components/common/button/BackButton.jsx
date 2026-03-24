
const BackButton = ({ onClick, text = "목록으로" }) => {
    return (
        <button
            onClick={onClick}
            className="flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-4 group"
        >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            
            <span className="text-sm">{text}</span>
        </button>
    );
};

export default BackButton;
