import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useScheduleStore } from '../../../store/schedule';
import { useTeamStore } from '../../../store/team';
import { useStadiumStore } from '../../../store/stadium';
import { teamActions } from '../../../store/team/actions';
import { stadiumActions } from '../../../store/stadium/actions';
import { updateSchedule, deleteSchedule } from '../../../apis/schedule';
import ErrorMessage from '../../common/ErrorMessage';
import { DeleteConfirmModal } from '../../common';
import ScheduleForm from '../ScheduleForm';
import DetailHeader from './DetailHeader';
import DetailBasicInfo from './DetailBasicInfo';
import DetailManagementInfo from './DetailManagementInfo';
import ReservationStatus from './ReservationStatus';
import { scheduleActions } from '../../../store/schedule/actions';

const ScheduleDetailView = () => {
    const { scheduleId } = useParams();
    const navigate = useNavigate();

    // Store
    const {
        currentSchedule,
        detailLoading,
        detailError,
        isEditing,
        fetchSchedule,
        resetCurrentSchedule,
        setIsEditing
    } = useScheduleStore();

    const teams = useTeamStore((state) => state.teams);
    const stadiums = useStadiumStore((state) => state.stadiums);

    // Local state for delete modal
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        loading: false
    });

    // 데이터 로드
    useEffect(() => {
        if (scheduleId) {
            fetchSchedule(scheduleId);
            teamActions.fetchTeams();
            stadiumActions.fetchStadiums();
        }

        // 언마운트 시 정리
        return () => {
            resetCurrentSchedule();
        };
    }, [scheduleId]);

    // 수정 핸들러
    const handleUpdate = async (scheduleData) => {
        try {
            await updateSchedule(scheduleId, scheduleData);
            await fetchSchedule(scheduleId);
            setIsEditing(false);
        } catch (err) {
            console.error('경기 일정 수정 실패:', err);
            throw err;
        }
    };

    // 삭제 핸들러
    const handleDelete = async () => {
        try {
            setDeleteModal(prev => ({ ...prev, loading: true }));
            await deleteSchedule(scheduleId);
            scheduleActions.fetchSchedules()
            navigate('/admin/schedules');
        } catch (err) {
            console.error('경기 일정 삭제 실패:', err);
            setDeleteModal(prev => ({ ...prev, loading: false, isOpen: false }));
        }
    };

    // 로딩 상태
    if (detailLoading) {
        return (
            <div className="p-6 md:p-8 max-w-5xl mx-auto">
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl"></div>
                        <div className="relative animate-spin rounded-full h-16 w-16 border-4 border-dark-border border-t-primary"></div>
                    </div>
                    <p className="mt-6 text-gray-400 font-medium">경기 일정을 불러오는 중...</p>
                </div>
            </div>
        );
    }

    // 에러 상태
    if (detailError && !currentSchedule) {
        return (
            <div className="p-6 md:p-8 max-w-5xl mx-auto">
                <div className="flex flex-col items-center justify-center py-16 px-4">
                    <div className="w-20 h-20 rounded-2xl bg-red-500/10 flex items-center justify-center border border-red-500/30 mb-6">
                        <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008h-.008v-.008z" />
                        </svg>
                    </div>
                    <ErrorMessage message={detailError} />
                    <button
                        onClick={() => navigate('/admin/schedules')}
                        className="mt-6 px-6 py-3 bg-dark-surface border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all cursor-pointer group"
                    >
                        <span className="flex items-center gap-2">
                            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                            </svg>
                            목록으로 돌아가기
                        </span>
                    </button>
                </div>
            </div>
        );
    }

    const getMatchTitle = (schedule) => {
        if (!schedule?.match) return '-';
        const homeTeam = schedule.match.homeTeam?.name || '홈팀';
        const awayTeam = schedule.match.awayTeam?.name || '어웨이팀';
        return `${homeTeam} vs ${awayTeam}`;
    };

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto animate-fade-in-up">
            {isEditing ? (
                <ScheduleForm
                    teams={teams}
                    stadiums={stadiums}
                    onSubmit={handleUpdate}
                    onCancel={() => setIsEditing(false)}
                    initialData={currentSchedule}
                />
            ) : (
                <>
                    <DetailHeader
                        onClick={() => navigate('/admin/schedules')}
                        isEditing={isEditing}
                        onEditToggle={() => setIsEditing(!isEditing)}
                        onDelete={() => setDeleteModal({ ...deleteModal, isOpen: true })}
                        onSendEmail={() => {/* 이메일 발송 로직 */}}
                    />
                    <ErrorMessage message={detailError} />
                    <div className="space-y-6">
                        <DetailBasicInfo schedule={currentSchedule} />
                        <ReservationStatus schedule={currentSchedule} />
                        <DetailManagementInfo schedule={currentSchedule} />
                    </div>
                </>
            )}

            {/* 삭제 확인 모달 */}
            <DeleteConfirmModal
                isOpen={deleteModal.isOpen}
                itemName={currentSchedule?.title || getMatchTitle(currentSchedule)}
                title="경기 일정 삭제"
                itemLabel="경기 일정"
                loading={deleteModal.loading}
                onConfirm={handleDelete}
                onCancel={() => setDeleteModal({ ...deleteModal, isOpen: false })}
            />
        </div>
    );
};

export default ScheduleDetailView;
