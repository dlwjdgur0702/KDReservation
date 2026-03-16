import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSchedule, updateSchedule, deleteSchedule } from '../../../apis/schedule';
import { getTeams } from '../../../apis/team';
import { getStadiums } from '../../../apis/stadium';
import Icons from '../../../components/team/Icons';
import BackButton from '../../../components/team/BackButton';
import SectionCard from '../../../components/team/SectionCard';
import ErrorMessage from '../../../components/common/ErrorMessage';

const DetailPage = () => {
    const { scheduleId } = useParams();
    const navigate = useNavigate();

    // State management
    const [schedule, setSchedule] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [teams, setTeams] = useState([]);
    const [stadiums, setStadiums] = useState([]);
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        loading: false
    });

    // Fetch schedule detail data
    const fetchSchedule = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getSchedule(scheduleId);
            setSchedule(data);
        } catch (err) {
            setError(err.message || '경기 일정을 불러오는데 실패했습니다.');
            console.error('경기 일정 상세 조회 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch teams and stadiums for dropdowns
    const fetchTeamsAndStadiums = async () => {
        try {
            const [teamsData, stadiumsData] = await Promise.all([
                getTeams(),
                getStadiums()
            ]);
            setTeams(teamsData || []);
            setStadiums(stadiumsData || []);
        } catch (err) {
            console.error('팀/경기장 목록 조회 실패:', err);
        }
    };

    // Load data on mount
    useEffect(() => {
        fetchSchedule();
        fetchTeamsAndStadiums();
    }, [scheduleId]);

    // Helper: Format date/time for display
    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    // Helper: Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Helper: Get match status
    const getMatchStatus = (matchDate) => {
        const now = new Date();
        const match = new Date(matchDate);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const matchDay = new Date(match.getFullYear(), match.getMonth(), match.getDate());

        if (matchDay < today) return { label: '종료', className: 'bg-gray-500/20 text-gray-400' };
        if (matchDay.getTime() === today.getTime()) return { label: '진행중', className: 'bg-primary/20 text-primary' };
        return { label: '예정', className: 'bg-blue-500/20 text-blue-400' };
    };

    // Helper: Get match title
    const getMatchTitle = (schedule) => {
        if (!schedule?.match) return '-';
        const homeTeam = schedule.match.homeTeam?.name || '홈팀';
        const awayTeam = schedule.match.awayTeam?.name || '어웨이팀';
        return `${homeTeam} vs ${awayTeam}`;
    };

    // ... rest of component will be added in next tasks

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
            {/* Content will be added in next tasks */}
        </div>
    );
};

export default DetailPage;
