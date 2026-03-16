// main_view/src/components/common/Modal.jsx
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const Modal = ({
    isOpen = false,
    onClose,
    children,
    title,
    description,
    showCloseButton = true,
    closeOnBackdropClick = true,
    closeOnEscape = true,
    size = "md",
    className = "",
    overlayClassName = "",
    footer,
    icon: Icon,
}) => {
    const rootRef = useRef(null);
    const contentRef = useRef(null);

    // Escape 키로 모달 닫기
    useEffect(() => {
        if (!isOpen || !closeOnEscape) return;

        const handleEscape = (e) => {
            if (e.key === "Escape") {
                onClose?.();
            }
        };

        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [isOpen, closeOnEscape, onClose]);

    // body 스크롤 방지
    useEffect(() => {
        if (!isOpen) return;

        const originalStyle = window.getComputedStyle(document.body).overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = originalStyle;
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleBackdropClick = (e) => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
            onClose?.();
        }
    };

    const sizeClasses = {
        sm: "max-w-[420px]",
        md: "max-w-[540px]",
        lg: "max-w-[720px]",
        xl: "max-w-[960px]",
        full: "max-w-[1200px]",
    };

    return createPortal(
        <div
            ref={rootRef}
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 ${overlayClassName}`}
            onClick={handleBackdropClick}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200" />

            {/* Modal Content */}
            <div
                ref={contentRef}
                className={`relative w-full ${sizeClasses[size]} animate-modal-in ${className}`}
                onClick={(e) => e.stopPropagation()}>
                {/* Modal Container */}
                <div className="relative bg-dark-surface rounded-2xl shadow-[0_8px_64px_-8px_rgba(0,0,0,0.5)] overflow-hidden">
                    {/* Subtle top accent */}
                    <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

                    {/* Header */}
                    {(title || showCloseButton) && (
                        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 sm:px-8 sm:pt-8 sm:pb-5">
                            <div className="flex items-start gap-4">
                                {Icon && (
                                    <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <Icon className="w-5 h-5 text-primary" />
                                    </div>
                                )}
                                <div>
                                    {title && (
                                        <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
                                            {title}
                                        </h2>
                                    )}
                                    {description && (
                                        <p className="mt-1 text-sm text-gray-400 leading-relaxed">
                                            {description}
                                        </p>
                                    )}
                                </div>
                            </div>
                            {showCloseButton && (
                                <button
                                    onClick={onClose}
                                    className="flex-shrink-0 p-2.5 -mr-2.5 -mt-2.5 text-gray-500 hover:text-gray-300 hover:bg-white/5 rounded-lg transition-all duration-150">
                                    <X className="w-5 h-5" />
                                    <span className="sr-only">닫기</span>
                                </button>
                            )}
                        </div>
                    )}

                    {/* Content */}
                    <div className={title || description ? "px-6 sm:px-8 pb-6" : "p-6 sm:p-8"}>
                        {children}
                    </div>

                    {/* Footer */}
                    {footer && (
                        <>
                            <div className="px-6 sm:px-8 pt-4 pb-6">
                                <div className="flex items-center justify-end gap-3">
                                    {footer}
                                </div>
                            </div>
                            <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-dark-border/50 to-transparent" />
                        </>
                    )}
                </div>

                {/* Subtle glow behind modal */}
                <div className="absolute -inset-px bg-gradient-to-br from-primary/20 via-transparent to-transparent -z-10 rounded-2xl blur-xl opacity-40" />
            </div>
        </div>,
        document.body,
    );
};

export default Modal;
