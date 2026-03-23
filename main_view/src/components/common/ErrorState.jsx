// src/components/common/ErrorState.jsx
import PropTypes from "prop-types";

export const ErrorState = ({ error, onRetry, retryText = "다시 시도" }) => {
    return (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center backdrop-blur-sm">
            <svg
                className="w-12 h-12 text-red-500 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
            <p className="text-red-400 font-medium">{error}</p>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="mt-4 px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all duration-300">
                    {retryText}
                </button>
            )}
        </div>
    );
};

ErrorState.propTypes = {
    error: PropTypes.string.isRequired,
    onRetry: PropTypes.func,
    retryText: PropTypes.string,
};

ErrorState.defaultProps = {
    retryText: "다시 시도",
};
