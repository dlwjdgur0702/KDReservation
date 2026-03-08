import Icons from '../../../../components/team/Icons';

const DeleteConfirmModal = ({
    isOpen = false,
    scheduleName = '',
    onConfirm,
    onCancel,
    loading = false
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* 백드롭 */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
                onClick={onCancel}
            />

            {/* 모달 */}
            <div className="relative bg-dark-surface border border-dark-border rounded-2xl p-6 w-full max-w-md mx-4 animate-modal-in shadow-2xl">
                {/* 헤더 */}
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                        <Icons.trash className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">경기 일정 삭제</h3>
                        <p className="text-sm text-gray-400 mt-1">이 작업은 되돌릴 수 없습니다</p>
                    </div>
                </div>

                {/* 내용 */}
                <div className="mb-6">
                    <p className="text-gray-300">
                        정말로 <span className="text-white font-medium">{scheduleName}</span> 경기 일정을 삭제하시겠습니까?
                    </p>
                </div>

                {/* 버튼 */}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 px-4 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        취소
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Icons.loading className="w-5 h-5 animate-spin" />
                                <span>삭제 중...</span>
                            </>
                        ) : (
                            <>
                                <Icons.trash className="w-5 h-5" />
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
