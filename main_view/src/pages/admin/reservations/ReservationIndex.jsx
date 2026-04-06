import React, { useState, useEffect, useCallback } from 'react';
import { reservationApi } from '@/apis/reservation';

const ReservationIndex = () => {
    // 상태 관리
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // 페이징 관련
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const ITEMS_PER_PAGE = 15;

    // 검색 및 필터 상태
    const [isAdvancedSearchOpen, setIsAdvancedSearchOpen] = useState(false);
    const [searchCategory, setSearchCategory] = useState('reservation_code');
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        team: '',
        stadium: '',
        date: ''
    });

    // API 호출 함수 (검색어 변경 시 디바운스 등을 적용할 수도 있음)
    const fetchReservations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                page: currentPage - 1, // 백엔드 Pageable은 0부터 시작하는 경우가 많음
                size: ITEMS_PER_PAGE,
                category: searchCategory,
                term: searchTerm,
                team: filters.team,
                stadium: filters.stadium,
                date: filters.date
            };
            
            const data = await reservationApi.getAdminReservations(params);
            
            // 백엔드 Page 객체 구조에 맞춰 데이터 저장
            // 예: { content: [], totalPages: 0, totalElements: 0 }
            setReservations(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);
        } catch (err) {
            setError('예약 데이터를 불러오는 중 오류가 발생했습니다.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [currentPage, searchCategory, searchTerm, filters]);

    // 필터/검색/페이지 변경 시 데이터 재호출
    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    // 검색어 입력 시 첫 페이지로 리셋
    const handleSearchChange = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    // 필터 초기화
    const resetFilters = () => {
        setSearchTerm('');
        setFilters({ team: '', stadium: '', date: '' });
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    // 상태값에 따른 뱃지 스타일 설정
    const getStatusBadge = (status) => {
        const styles = {
            pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
            paid: "bg-green-500/10 text-green-500 border-green-500/20",
            refunded: "bg-red-500/10 text-red-500 border-red-500/20",
            cancelled: "bg-gray-500/10 text-gray-500 border-gray-500/20",
            expired: "bg-orange-500/10 text-orange-500 border-orange-500/20",
            failed: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        };

        const labels = {
            pending: "결제대기",
            paid: "결제완료",
            refunded: "환불완료",
            cancelled: "취소완료",
            expired: "기간만료",
            failed: "결제실패"
        };

        return (
            <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${styles[status] || styles.pending}`}>
                {labels[status] || status.toUpperCase()}
            </span>
        );
    };

    return (
        <div className="p-6 min-h-screen bg-transparent">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">예약 관리</h1>
                    <p className="text-gray-400 mt-1">시스템의 모든 예약 및 결제 내역을 관리합니다.</p>
                </div>
                <div className="flex items-center gap-3 bg-dark-surface/50 border border-dark-border/50 px-4 py-2 rounded-xl backdrop-blur-sm">
                    <span className="text-sm text-gray-400 font-medium text-nowrap">전체 내역:</span>
                    <span className="text-primary font-bold">{totalElements}건</span>
                </div>
            </div>

            {/* Search Bar Section */}
            <div className="mb-6 space-y-4">
                <div className="flex flex-wrap items-center gap-3 bg-dark-surface/40 p-4 rounded-2xl border border-dark-border/50 backdrop-blur-md shadow-xl">
                    <select 
                        value={searchCategory}
                        onChange={(e) => {
                            setSearchCategory(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="bg-dark-bg/50 border border-dark-border/50 text-gray-300 text-sm rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all cursor-pointer"
                    >
                        <option value="reservation_code">예약번호</option>
                        <option value="payment_code">결제번호</option>
                        <option value="user_id">유저ID</option>
                    </select>

                    <div className="flex-1 min-w-[200px] relative">
                        <input 
                            type="text" 
                            placeholder="검색어를 입력하세요..."
                            value={searchTerm}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="w-full bg-dark-bg/50 border border-dark-border/50 text-white text-sm rounded-xl pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-gray-600"
                        />
                        <svg className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    <button 
                        onClick={() => setIsAdvancedSearchOpen(!isAdvancedSearchOpen)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                            isAdvancedSearchOpen 
                            ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                            : 'bg-dark-bg/50 text-gray-400 border-dark-border/50 hover:text-white hover:bg-white/5'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                        상세 검색
                    </button>
                    <button 
                        onClick={resetFilters}
                        className="p-2.5 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-all border border-transparent hover:border-red-400/20"
                        title="초기화"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </button>
                </div>

                {isAdvancedSearchOpen && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-dark-surface/30 p-5 rounded-2xl border border-dark-border/30 backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500 ml-1">팀 선택</label>
                            <select 
                                value={filters.team}
                                onChange={(e) => {
                                    setFilters({...filters, team: e.target.value});
                                    setCurrentPage(1);
                                }}
                                className="w-full bg-dark-bg/40 border border-dark-border/50 text-gray-300 text-sm rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none transition-all cursor-pointer"
                            >
                                <option value="">모든 팀</option>
                                <option value="doosan">두산 베어스</option>
                                <option value="lg">LG 트윈스</option>
                                <option value="kia">KIA 타이거즈</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500 ml-1">구장 선택</label>
                            <select 
                                value={filters.stadium}
                                onChange={(e) => {
                                    setFilters({...filters, stadium: e.target.value});
                                    setCurrentPage(1);
                                }}
                                className="w-full bg-dark-bg/40 border border-dark-border/50 text-gray-300 text-sm rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none transition-all cursor-pointer"
                            >
                                <option value="">모든 구장</option>
                                <option value="seoul">잠실 야구장</option>
                                <option value="daegu">대구 라이온즈 파크</option>
                                <option value="gwangju">광주 챔피언스 필드</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-500 ml-1">예약 날짜</label>
                            <input 
                                type="date" 
                                value={filters.date}
                                onChange={(e) => {
                                    setFilters({...filters, date: e.target.value});
                                    setCurrentPage(1);
                                }}
                                className="w-full bg-dark-bg/40 border border-dark-border/50 text-gray-300 text-sm rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Table Container */}
            <div className="bg-dark-surface/40 border border-dark-border/50 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md min-h-[400px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-dark-bg/60 text-gray-400 text-xs font-semibold uppercase tracking-wider border-b border-dark-border/50">
                                <th className="px-6 py-5">ID</th>
                                <th className="px-6 py-5">예약번호</th>
                                <th className="px-6 py-5">결제번호</th>
                                <th className="px-6 py-5">유저ID</th>
                                <th className="px-6 py-5 text-center">매수</th>
                                <th className="px-6 py-5 text-center">상태</th>
                                <th className="px-6 py-5">예약일시</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dark-border/30">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                            <p className="text-gray-400">데이터를 불러오는 중입니다...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : reservations.length > 0 ? (
                                reservations.map((res) => (
                                    <tr key={res.id} className="group hover:bg-white/[0.03] transition-all duration-200">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-500">#{res.id}</td>
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-sm text-primary-light group-hover:text-primary transition-colors">
                                                {res.reservation_code || res.reservationCode}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {res.payment_code || res.paymentCode ? (
                                                <span className="font-mono text-sm text-gray-300 bg-white/5 px-2 py-1 rounded">
                                                    {res.payment_code || res.paymentCode}
                                                </span>
                                            ) : (
                                                <span className="text-gray-600 italic text-xs">결제 전</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] text-primary font-bold">
                                                    {(res.user_id || res.userId || 'U').substring(0, 1).toUpperCase()}
                                                </div>
                                                <span className="text-sm text-gray-300">{res.user_id || res.userId}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-sm font-semibold text-white">{res.seat_count || res.seatCount}</span>
                                            <span className="text-xs text-gray-500 ml-1">매</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {getStatusBadge(res.status)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-500 font-medium">
                                                {res.createdAt ? new Date(res.createdAt).toLocaleString() : '-'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-6 py-20 text-center text-gray-500">
                                        {error || '예약 내역이 존재하지 않습니다.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Section */}
                {!loading && totalPages > 0 && (
                    <div className="px-6 py-5 bg-dark-bg/40 border-t border-dark-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-500">
                            Showing <span className="text-white font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="text-white font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, totalElements)}</span> of <span className="text-white font-medium">{totalElements}</span> results
                        </div>
                        <div className="flex items-center gap-2">
                            <button 
                                className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 border border-dark-border/50 rounded-xl transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                                disabled={currentPage === 1}
                                onClick={() => handlePageChange(currentPage - 1)}
                            >
                                이전
                            </button>
                            <div className="flex gap-1 overflow-x-auto max-w-[200px] sm:max-w-none no-scrollbar">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                                    <button 
                                        key={num}
                                        onClick={() => handlePageChange(num)}
                                        className={`w-10 h-10 flex-shrink-0 rounded-xl text-sm font-bold transition-all ${
                                            currentPage === num 
                                                ? 'bg-primary text-white shadow-lg shadow-primary/30 ring-2 ring-primary/20' 
                                                : 'text-gray-400 hover:bg-white/5 border border-transparent hover:border-dark-border/50'
                                        }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                            <button 
                                className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 border border-dark-border/50 rounded-xl transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                                disabled={currentPage === totalPages}
                                onClick={() => handlePageChange(currentPage + 1)}
                            >
                                다음
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReservationIndex;
