import PropTypes from 'prop-types';
import SectionCard from '../../team/SectionCard';
import { formatDate } from '../../../utils/dateUtil';

const DetailManagementInfo = ({ schedule }) => {
    if (!schedule) return null;

    return (
        <SectionCard title="관리 정보" icon="clock">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 생성일 */}
                <div className="group flex items-start gap-4 p-4 rounded-xl bg-dark-surface/30 border border-dark-border/30 hover:border-dark-border/60 transition-all duration-200">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-green-500/20 to-green-500/5 flex items-center justify-center border border-green-500/20">
                        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">생성일</label>
                        <p className="text-white mt-1 font-medium">{formatDate(schedule?.createdAt)}</p>
                    </div>
                </div>

                {/* 수정일 */}
                <div className="group flex items-start gap-4 p-4 rounded-xl bg-dark-surface/30 border border-dark-border/30 hover:border-dark-border/60 transition-all duration-200">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-500/5 flex items-center justify-center border border-blue-500/20">
                        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">수정일</label>
                        <p className="text-white mt-1 font-medium">{formatDate(schedule?.updatedAt)}</p>
                    </div>
                </div>
            </div>
        </SectionCard>
    );
};

DetailManagementInfo.propTypes = {
    schedule: PropTypes.object
};

export default DetailManagementInfo;
