import Icons from "./Icons";

const DeleteConfirmModal = ({ isOpen, itemName, onCancel, onConfirm, deleting }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-surface border border-dark-border rounded-2xl max-w-md w-full p-6 animate-modal-in">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                        <Icons.warning />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">팀 삭제</h3>
                        <p className="text-sm text-gray-400">이 작업은 되돌릴 수 없습니다</p>
                    </div>
                </div>

                <p className="text-gray-300 mb-6">
                    정말로 <span className="text-primary font-semibold">{itemName}</span> 팀을 삭제하시겠습니까?
                    이 작업은 되돌릴 수 없습니다.
                </p>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        disabled={deleting}
                        className="flex items-center gap-2 px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:text-white transition-all disabled:opacity-50"
                    >
                        <Icons.x />
                        <span>취소</span>
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={deleting}
                        className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
                    >
                        {deleting ? (
                            <>
                                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                <span>삭제 중...</span>
                            </>
                        ) : (
                            <>
                                <Icons.trash />
                                <span>삭제</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmModal;
