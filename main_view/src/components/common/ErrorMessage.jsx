import Icons from "../team/Icons";

const ErrorMessage = ({ message }) => {
    if (!message) return null;

    return (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 animate-fade-in">
            <Icons.error />
            <div className="flex-1">
                <p className="text-red-400 font-medium">입력 오류</p>
                <p className="text-red-300/80 text-sm mt-1">{message}</p>
            </div>
        </div>
    );
};

export default ErrorMessage;
