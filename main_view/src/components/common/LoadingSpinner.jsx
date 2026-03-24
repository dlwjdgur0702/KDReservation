import PropTypes from "prop-types";

const LoadingSpinner = ({ message = "불러오는 중..." }) => {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-dark-border border-t-primary rounded-full animate-spin mx-auto" />
                <p className="mt-4 text-gray-400">{message}</p>
            </div>
        </div>
    );
};

LoadingSpinner.propTypes = {
    message: PropTypes.string,
};

LoadingSpinner.defaultProps = {
    message: "불러오는 중...",
};

export default LoadingSpinner;

