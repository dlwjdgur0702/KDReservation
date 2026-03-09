import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchSchedules, deleteSchedule } from '../../../apis/schedule';
import { getTeams } from '../../../apis/team';
import { getStadiums } from '../../../apis/stadium';
import Icons from '../../../components/team/Icons';
import ErrorMessage from '../../../components/common/ErrorMessage';
import SearchFilterBar from '@/components/schedules/SearchFilterBar.jsx';
import ScheduleTable from '@/components/schedules/ScheduleTable.jsx';
import DeleteConfirmModal from '@/components/schedules/DeleteConfirmModal.jsx';

const ListPage = () => {
    const navigate = useNavigate();

    // 데이터 상태
    const [schedules, setSchedules] = useState([]);
    const [teams, setTeams] = useState([]);
    const [stadiums, setStadiums] = useState([]);

    // 로딩/에러 상태
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 필터 상태
    const [filters, setFilters] = useState({
        keyword: '',
        title: '',
        homeTeamId: '',
        awayTeamId: '',
        stadiumId: '',
        createdAfter: '',
        createdBefore: '',
        sort: 'createdAt',
        isDesc: true
    });

    // 페이징 상태 (1-based)
    const [page, setPage] = useState(1);
    const [size] = useState(10);
    const [totalPages, setTotalPages] = useState(0);

    // 삭제 모달 상태
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        scheduleId: null,
        scheduleName: '',
        loading: false
    });

    // 초기 데이터 로딩
    useEffect(() => {
        fetchTeams();
        fetchStadiums();
        fetchSchedules();
    }, []);

    // 검색 API 호출
    const fetchSchedules = async (searchFilters = filters, currentPage = page) => {
        try {
            setLoading(true);
            setError(null);

            const params = {
                ...searchFilters,
                page: currentPage,
                size
            };

            // 빈 문자열 필터 제거
            Object.keys(params).forEach(key => {
                if (params[key] === '') {
                    delete params[key];
                }
            });

            const response = await searchSchedules(params);
            setSchedules(response.dtoList || []);
            setTotalPages(response.totalPage || 0);
        } catch (err) {
            setError(err.message || '경기 일정 목록을 불러오는데 실패했습니다.');
            console.error('경기 일정 목록 조회 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    // 팀 목록 조회
    const fetchTeams = async () => {
        try {
            const data = await getTeams();
            setTeams(data || []);
        } catch (err) {
            console.error('팀 목록 조회 실패:', err);
        }
    };

    // 경기장 목록 조회
    const fetchStadiums = async () => {
        try {
            const data = await getStadiums();
            setStadiums(data || []);
        } catch (err) {
            console.error('경기장 목록 조회 실패:', err);
        }
    };

    // 필터 변경 핸들러
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // 검색 핸들러
    const handleSearch = () => {
        setPage(1);
        fetchSchedules(filters, 1);
        // 페이지 상단으로 스크롤
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 초기화 핸들러
    const handleReset = () => {
        const resetFilters = {
            keyword: '',
            title: '',
            homeTeamId: '',
            awayTeamId: '',
            stadiumId: '',
            createdAfter: '',
            createdBefore: '',
            sort: 'createdAt',
            isDesc: true
        };
        setFilters(resetFilters);
        setPage(1);
        fetchSchedules(resetFilters, 1);
    };

    // 페이지 변경 핸들러
    const handlePageChange = (newPage) => {
        setPage(newPage);
        fetchSchedules(filters, newPage);
        // 페이지 상단으로 스크롤
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 수정 핸들러
    const handleEdit = (id) => {
        navigate(`/admin/schedules/${id}/edit`);
    };

    // 삭제 모달 열기
    const handleDeleteClick = (id) => {
        const schedule = schedules.find(s => s.id === id);
        const homeTeam = schedule?.match?.homeTeam?.name || '홈팀';
        const awayTeam = schedule?.match?.awayTeam?.name || '어웨이팀';
        setDeleteModal({
            isOpen: true,
            scheduleId: id,
            scheduleName: `${homeTeam} vs ${awayTeam}`,
            loading: false
        });
    };

    // 삭제 확인
    const handleDeleteConfirm = async () => {
        try {
            setDeleteModal(prev => ({ ...prev, loading: true }));
            await deleteSchedule(deleteModal.scheduleId);
            setDeleteModal({ isOpen: false, scheduleId: null, scheduleName: '', loading: false });
            fetchSchedules(filters, page);
        } catch (err) {
            setError(err.message || '삭제에 실패했습니다.');
            setDeleteModal(prev => ({ ...prev, loading: false }));
        }
    };

    // 삭제 모달 닫기
    const handleDeleteCancel = () => {
        setDeleteModal({ isOpen: false, scheduleId: null, scheduleName: '', loading: false });
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fade-in-up">
            {/* 헤더 */}
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                            <Icons.calendar className="w-7 h-7 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white">경기 일정 관리</h1>
                            <p className="text-gray-400 text-sm mt-1">경기 일정을 검색하고 관리하세요</p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/admin/schedules/new')}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all"
                    >
                        <Icons.plus className="w-5 h-5" />
                        <span>새 일정 등록</span>
                    </button>
                </div>
            </div>

            {/* 에러 메시지 */}
            <ErrorMessage message={error} />

            {/* 검색 & 필터 */}
            <div className="mb-6">
                <SearchFilterBar
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onSearch={handleSearch}
                    onReset={handleReset}
                    teams={teams}
                    stadiums={stadiums}
                />
            </div>

            {/* 데이터 테이블 */}
            <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl overflow-hidden">
                <ScheduleTable
                    schedules={schedules}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                />
            </div>

            {/* 페이징 */}
            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1}
                        className="px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        이전
                    </button>

                    <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`min-w-[40px] h-10 rounded-lg transition-all ${
                                    page === pageNum
                                        ? 'bg-primary text-white'
                                        : 'border border-dark-border text-gray-300 hover:border-gray-500 hover:text-white'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page >= totalPages}
                        className="px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        다음
                    </button>
                </div>
            )}

            {/* 결과 개수 */}
            {schedules.length > 0 && (
                <div className="mt-4 text-center text-sm text-gray-400">
                    총 {schedules.length}개의 경기 일정
                </div>
            )}

            {/* 삭제 확인 모달 */}
            <DeleteConfirmModal
                isOpen={deleteModal.isOpen}
                scheduleName={deleteModal.scheduleName}
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
                loading={deleteModal.loading}
            />
        </div>
    );
};

export default ListPage;
