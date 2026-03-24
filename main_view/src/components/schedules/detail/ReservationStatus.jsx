import PropTypes from 'prop-types';
import SectionCard from '../../team/SectionCard';

const ReservationStatus = ({ schedule }) => {
    if (!schedule?.match?.stadium?.viewpoints) {
        return (
            <SectionCard title="예약 현황" icon="users">
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gray-500/10 flex items-center justify-center border border-gray-500/20 mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <p className="text-gray-400">등록된 좌석 섹션이 없습니다</p>
                </div>
            </SectionCard>
        );
    }

    const viewpoints = schedule.match.stadium.viewpoints;

    // 전체 좌석 계산
    const totalCapacity = viewpoints.reduce((sum, vp) => sum + (vp.capacity || 0), 0);
    const totalReserved = viewpoints.reduce((sum, vp) => sum + (vp.reservedCount || 0), 0);
    const totalAvailable = totalCapacity - totalReserved;
    const occupancyRate = totalCapacity > 0 ? Math.round((totalReserved / totalCapacity) * 100) : 0;

    // 점유율에 따른 색상
    const getOccupancyColor = (rate) => {
        if (rate >= 90) return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', label: '만료' };
        if (rate >= 70) return { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30', label: '혼잡' };
        if (rate >= 50) return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30', label: '보통' };
        return { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30', label: '여유' };
    };

    const occupancyStatus = getOccupancyColor(occupancyRate);

    return (
        <SectionCard title="예약 현황" icon="users">
            <div className="space-y-6">
                {/* 전체 현황 요약 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-dark-surface/50 border border-dark-border/50 text-center">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">전체 좌석</p>
                        <p className="text-2xl font-bold text-white">{totalCapacity.toLocaleString()}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-center">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">예약 완료</p>
                        <p className="text-2xl font-bold text-primary">{totalReserved.toLocaleString()}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-center">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">잔여 좌석</p>
                        <p className="text-2xl font-bold text-green-400">{totalAvailable.toLocaleString()}</p>
                    </div>
                    <div className={`p-4 rounded-xl ${occupancyStatus.bg} border ${occupancyStatus.border} text-center`}>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">점유율</p>
                        <p className={`text-2xl font-bold ${occupancyStatus.text}`}>{occupancyRate}%</p>
                    </div>
                </div>

                {/* 섹션별 현황 */}
                <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-3">섹션별 현황</h3>
                    <div className="space-y-3">
                        {viewpoints.map((viewpoint) => {
                            const capacity = viewpoint.capacity || 0;
                            const reserved = viewpoint.reservedCount || 0;
                            const available = capacity - reserved;
                            const rate = capacity > 0 ? Math.round((reserved / capacity) * 100) : 0;
                            const status = getOccupancyColor(rate);

                            return (
                                <div
                                    key={viewpoint.id}
                                    className="group p-4 rounded-xl bg-dark-surface/30 border border-dark-border/30 hover:border-dark-border/60 transition-all duration-200"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`px-2 py-1 text-xs font-medium rounded-lg ${status.bg} ${status.text} border ${status.border}`}>
                                                {status.label}
                                            </div>
                                            <h4 className="font-medium text-white">{viewpoint.name}</h4>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-lg font-bold text-white">{rate}%</span>
                                            <span className="text-sm text-gray-400 ml-1">({reserved}/{capacity})</span>
                                        </div>
                                    </div>
                                    {/* 진행 바 */}
                                    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${
                                                rate >= 90 ? 'bg-red-500' :
                                                rate >= 70 ? 'bg-orange-500' :
                                                rate >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                                            }`}
                                            style={{ width: `${Math.min(rate, 100)}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                                        <span>잔여: <span className="text-green-400 font-medium">{available}석</span></span>
                                        <span>가격: <span className="text-white font-medium">{viewpoint.price?.toLocaleString()}원</span></span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </SectionCard>
    );
};

ReservationStatus.propTypes = {
    schedule: PropTypes.object
};

export default ReservationStatus;
