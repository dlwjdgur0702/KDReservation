import PropTypes from 'prop-types';
import Icons from '../../team/Icons';
import BackButton from '../../team/BackButton';

const DetailHeader = ({ isEditing, onEditToggle, onDelete, onClick, onSendEmail }) => {
    return (
        <div className="mb-8">
            <BackButton onClick={onClick} />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl"></div>
                        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/15 flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/10">
                            <Icons.calendar className="w-8 h-8 text-primary" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white">경기 일정 상세</h1>
                        <p className="text-gray-400 text-sm mt-1">경기 일정 정보를 확인하고 관리하세요</p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={onSendEmail}
                        className="group flex items-center gap-2 px-5 py-2.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-xl hover:bg-blue-500/20 hover:border-blue-500/50 hover:text-blue-300 transition-all duration-200 cursor-pointer"
                    >
                        <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        이메일 발송
                    </button>
                    <button
                        onClick={onEditToggle}
                        className="group flex items-center gap-2 px-5 py-2.5 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white hover:bg-dark-surface/50 transition-all duration-200 cursor-pointer"
                    >
                        <Icons.edit className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        {isEditing ? '취소' : '수정'}
                    </button>
                    <button
                        onClick={onDelete}
                        className="group flex items-center gap-2 px-5 py-2.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/20 hover:border-red-500/50 hover:text-red-300 transition-all duration-200 cursor-pointer"
                    >
                        <Icons.trash className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        삭제
                    </button>
                </div>
            </div>
        </div>
    );
};

DetailHeader.propTypes = {
    isEditing: PropTypes.bool.isRequired,
    onEditToggle: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    onClick: PropTypes.func,
    onSendEmail: PropTypes.func
};

export default DetailHeader;
