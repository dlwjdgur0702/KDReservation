import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { teamActions } from '../../../store/team/actions';
import { stadiumActions } from '../../../store/stadium/actions';
import { scheduleActions } from '../../../store/schedule/actions';
import { useScheduleStore } from '../../../store/schedule';
import { useTeamStore } from '../../../store/team';
import { useStadiumStore } from '../../../store/stadium';
import { formatDateTime } from '../../../utils/dateUtil';
import ErrorMessage from '../../../components/common/ErrorMessage';
import ListView from '@/components/common/ListView.jsx';
import AdminContentHeader from '../../../components/header/AdminContentHeader';
import SearchFilterBar from '@/components/schedules/SearchFilterBar.jsx';

const ListPage = () => {
    const navigate = useNavigate();

    // Store
    const teams = useTeamStore((state) => state.teams);
    const stadiums = useStadiumStore((state) => state.stadiums);

    // 검색어 상태
    const [searchKeyword, setSearchKeyword] = useState('');

    // 필터 열림 상태
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // 필터 상태
    const [filters, setFilters] = useState({
        homeTeamId: '',
        awayTeamId: '',
        stadiumId: '',
        matchDateFrom: '',
        matchDateTo: ''
    });

    // zustand store
    const {
        schedules,
        loading,
        error,
        currentPage,
        totalPages,
        totalElements
    } = useScheduleStore();

    // 경기 상태 계산
    const getMatchStatus = (matchDate) => {
        const now = new Date();
        const match = new Date(matchDate);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const matchDay = new Date(match.getFullYear(), match.getMonth(), match.getDate());

        if (matchDay < today) return { label: '종료', className: 'bg-gray-500/20 text-gray-400' };
        if (matchDay.getTime() === today.getTime()) return { label: '진행중', className: 'bg-primary/20 text-primary' };
        return { label: '예정', className: 'bg-blue-500/20 text-blue-400' };
    };

    // 제목 생성
    const getTitle = (schedule) => {
        return schedule.title || '제목 없음';
    };

    // 초기 데이터 로딩
    useEffect(() => {
        // Store에서 팀과 경기장 데이터 로드
        teamActions.fetchTeams();
        stadiumActions.fetchStadiums();

        // 스케줄이 비어있으면 1페이지 로드
        if (schedules.length === 0) {
            scheduleActions.fetchSchedules({ page: 1, size: 10 });
        }
    }, []); // 마운트 시 한 번만 실행

    // 검색 API 호출
    const fetchSchedules = async (keyword = null, filterParams = null) => {
        try {
            const params = {
                page: currentPage, // 0-based로 변환
                size: 10
            };
            if (keyword) {
                params.keyword = keyword;
            }
            if (filterParams) {
                Object.keys(filterParams).forEach(key => {
                    if (filterParams[key]) {
                        params[key] = filterParams[key];
                    }
                });
            }
            await scheduleActions.fetchSchedules(params);
        } catch (err) {
            // 에러는 store에서 처리됨
        }
    };

    // 검색어 변경 핸들러
    const handleSearchChange = (value) => {
        setSearchKeyword(value);
    };

    // 검색 실행 핸들러
    const handleSearch = () => {
        useScheduleStore.getState().setCurrentPage(1);
        fetchSchedules(searchKeyword, filters);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 필터 변경 핸들러
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // 필터 토글 핸들러
    const handleFilterToggle = () => {
        setIsFilterOpen((prev) => !prev);
    };

    // 필터 초기화 핸들러
    const handleFilterReset = () => {
        setFilters({
            homeTeamId: '',
            awayTeamId: '',
            stadiumId: '',
            matchDateFrom: '',
            matchDateTo: ''
        });
        setSearchKeyword('');
        fetchSchedules();
    };

    // 페이지 변경 핸들러
    const handlePageChange = (newPage) => {
        useScheduleStore.getState().setCurrentPage(newPage);
        fetchSchedules();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ListView 컬럼 정의
    const columns = [
        {
            key: 'id',
            label: 'ID',
            width: 'w-16',
            align: 'left',
            render: (row) => row.id
        },
        {
            key: 'title',
            label: '제목',
            width: 'w-auto',
            align: 'left',
            render: (row) => (
                <button
                    onClick={() => navigate(`/admin/schedules/${row.id}`)}
                    className="text-left hover:text-primary transition-colors"
                >
                    {getTitle(row)}
                </button>
            )
        },
        {
            key: 'homeTeam',
            label: '홈팀',
            width: 'w-24',
            align: 'left',
            render: (row) => row.match?.homeTeam?.name || '-'
        },
        {
            key: 'awayTeam',
            label: '어웨이팀',
            width: 'w-24',
            align: 'left',
            render: (row) => row.match?.awayTeam?.name || '-'
        },
        {
            key: 'stadium',
            label: '경기장',
            width: 'w-28',
            align: 'left',
            render: (row) => row.match?.stadium?.name || '-'
        },
        {
            key: 'matchDate',
            label: '경기일시',
            width: 'w-36',
            align: 'left',
            render: (row) => formatDateTime(row.matchDate)
        },
        {
            key: 'status',
            label: '상태',
            width: 'w-20',
            align: 'left',
            render: (row) => {
                const status = getMatchStatus(row.matchDate);
                return <span className={`px-2 py-1 text-xs rounded-full ${status.className}`}>{status.label}</span>;
            }
        }
    ];

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fade-in-up">
            {/* 헤더 */}
            <AdminContentHeader
                title={"경기 일정"}
                summery={"경기 일정을 검색하고 관리하세요"}
                buttonName={"새 일정"}
                onClick={() => navigate('/admin/schedules/new')}
                searchValue={searchKeyword}
                onSearchChange={handleSearchChange}
                onSearch={handleSearch}
                searchPlaceholder="팀명 또는 경기장으로 검색"
                isFilterOpen={isFilterOpen}
                onFilterToggle={handleFilterToggle}
                filterContent={
                    <SearchFilterBar
                        filters={filters}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={handleFilterReset}
                        teams={teams}
                        stadiums={stadiums}
                        inlineMode
                    />
                }
            />

            {/* 에러 메시지 */}
            <ErrorMessage message={error} />

            {/* 데이터 테이블 */}
            <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl overflow-hidden">
                <ListView
                    columns={columns}
                    data={schedules}
                    loading={loading}
                    emptyMessage="경기 일정이 없습니다"
                />
            </div>

            {/* 페이징 */}
            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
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
                                    currentPage === pageNum
                                        ? 'bg-primary text-white'
                                        : 'border border-dark-border text-gray-300 hover:border-gray-500 hover:text-white'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        className="px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        다음
                    </button>
                </div>
            )}

            {/* 결과 개수 */}
            {schedules.length > 0 && (
                <div className="mt-4 text-center text-sm text-gray-400">
                    총 {totalElements}개의 경기 일정
                </div>
            )}
        </div>
    );
};

export default ListPage;
