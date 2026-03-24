// src/components/common/DeleteConfirmModal.jsx
import { AlertTriangle } from "lucide-react";
import Icons from "../team/Icons";
import Modal from "./Modal";

const DeleteConfirmModal = ({
    isOpen = false,
    itemName = '',
    title = "삭제",
    description = "이 작업은 되돌릴 수 없습니다",
    itemLabel = "항목",
    onConfirm,
    onCancel,
    loading = false
}) => {
    const displayName = itemName || itemLabel;
    const footer = (
        <>
            <button
                onClick={onCancel}
                disabled={loading}
                className="px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-150 disabled:opacity-50">
                취소
            </button>
            <button
                onClick={onConfirm}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                    <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>삭제 중...</span>
                    </>
                ) : (
                    <>
                        <Icons.trash className="w-4 h-4" />
                        <span>삭제</span>
                    </>
                )}
            </button>
        </>
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title={title}
            description={description}
            size="sm"
            icon={() => (
                <div className="w-11 h-11 rounded-xl bg-red-500/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
            )}
            footer={footer}
            closeOnBackdropClick={!loading}>
            <p className="text-gray-300 leading-relaxed">
                정말로 <span className="text-white font-medium">{displayName}</span>{itemLabel !== "항목" ? ` ${itemLabel}` : ""}을(를) 삭제하시겠습니까?
            </p>
        </Modal>
    );
};

export default DeleteConfirmModal;
