import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSchedule } from '../../../apis/schedule';
import { teamActions } from '../../../store/team/actions';
import { scheduleActions } from '../../../store/schedule/actions';
import { stadiumActions } from '../../../store/stadium/actions';
import { useTeamStore } from '../../../store/team';
import { useStadiumStore } from '../../../store/stadium';
import Icons from '../../../components/common/Icons';
import ErrorMessage from '../../../components/common/ErrorMessage';
import BackButton from '../../../components/common/button/BackButton';
import ScheduleForm from '../../../components/schedules/ScheduleForm';

const AddPage = () => {
    const navigate = useNavigate();

    // Store
    const teams = useTeamStore((state) => state.teams);
    const stadiums = useStadiumStore((state) => state.stadiums);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 초기 데이터 로딩
    useEffect(() => {
        // Store에서 팀과 경기장 데이터 로드
        teamActions.fetchTeams();
        stadiumActions.fetchStadiums();
    }, []);

    const handleSubmit = async (scheduleData) => {
        try {
            setLoading(true);
            setError(null);

            await createSchedule(scheduleData);
            scheduleActions.fetchSchedules()
            // 목록 페이지로 이동
            navigate('/admin/schedules');
        } catch (err) {
            setError(err.message || '경기 일정 생성에 실패했습니다.');
            console.error('경기 일정 생성 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        navigate('/admin/schedules');
    };

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto animate-fade-in-up">
            {/* 헤더 */}
            <div className="mb-8">
                <BackButton onClick={handleCancel} />

                {/* 타이틀 */}
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                        <Icons.calendar className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">새 경기 일정 등록</h1>
                        <p className="text-gray-400 text-sm mt-1">경기 일정 정보를 입력하세요</p>
                    </div>
                </div>
            </div>

            {/* 에러 메시지 */}
            <ErrorMessage message={error} />

            {/* 폼 */}
            <ScheduleForm
                teams={teams}
                stadiums={stadiums}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                loading={loading}
            />
        </div>
    );
};

export default AddPage;
