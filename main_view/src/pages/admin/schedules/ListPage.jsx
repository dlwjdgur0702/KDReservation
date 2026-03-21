import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchSchedules } from '../../../apis/schedule';
import { getTeams } from '../../../apis/team';
import { getStadiums } from '../../../apis/stadium';
import Icons from '../../../components/team/Icons';
import ErrorMessage from '../../../components/common/ErrorMessage';
import SearchFilterBar from '@/components/schedules/SearchFilterBar.jsx';
import ListView from '@/components/common/ListView.jsx';
import AdminContentHeader from '../../../components/header/AdminContentHeader';

const ListPage = () => {
    const navigate = useNavigate();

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

    // 날짜 포맷팅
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

    // 제목 생성
    const getTitle = (schedule) => {
        const homeTeam = schedule.match?.homeTeam?.name || '홈팀';
        const awayTeam = schedule.match?.awayTeam?.name || '어웨이팀';
        return `${homeTeam} vs ${awayTeam}`;
    };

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
            render: (row) => getTitle(row)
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
            <AdminContentHeader title={"경기 일정"} summery={"경기 일정을 검색하고 관리하세요"} buttonName={"새 일정"} onClick={() => navigate('/admin/schedules/new')}></AdminContentHeader>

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
        </div>
    );
};

export default ListPage;
