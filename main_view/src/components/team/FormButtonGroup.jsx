import Icons from "./Icons";

const FormButtonGroup = ({ onCancel, onSubmit, loading, submitText = "저장", cancelText = "취소" }) => {
    return (
        <div className="flex justify-end gap-3 pt-2">
            <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Icons.x />
                <span>{cancelText}</span>
            </button>
            <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? (
                    <>
                        <Icons.loading />
                        <span>저장 중...</span>
                    </>
                ) : (
                    <>
                        <Icons.check />
                        <span>{submitText}</span>
                    </>
                )}
            </button>
        </div>
    );
};

export default FormButtonGroup;
