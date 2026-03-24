// src/components/common/button/Button.jsx
import PropTypes from "prop-types";

const Button = ({
    children,
    onClick,
    variant = "primary",
    className = "",
}) => {
    const variants = {
        primary:
            "bg-primary hover:bg-primary-hover text-white font-bold shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 active:translate-y-0",
        secondary: "bg-slate-700 hover:bg-slate-600 text-white font-semibold",
        ghost: "bg-slate-800/50 hover:bg-slate-800/70 text-slate-300",
    };

    const baseStyles = "px-6 py-3 rounded-lg transition-all duration-300";

    return (
        <button
            onClick={onClick}
            className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}>
            {children}
        </button>
    );
};

Button.propTypes = {
    children: PropTypes.node.isRequired,
    onClick: PropTypes.func,
    variant: PropTypes.oneOf(["primary", "secondary", "ghost"]),
    className: PropTypes.string,
};

Button.defaultProps = {
    variant: "primary",
    onClick: () => {},
    className: "",
};

export default Button;