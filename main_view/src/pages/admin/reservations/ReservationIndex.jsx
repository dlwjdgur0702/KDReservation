import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { reservationApi } from '@/apis/reservation';
import SearchFilterBar from '@/components/admins/reservations/SearchFilterBar';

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
    const [filters, setFilters] = useState({
        keyword: '',
        status: '',
        teamId: '',
        startDate: '',
        endDate: ''
    });

    // API 호출 함수
    const fetchReservations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // 필터 값 중 비어있는 항목을 제외
            const cleanFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, value]) => value !== '' && value !== null)
            );

            const params = {
                page: currentPage - 1, // 백엔드 Pageable은 0부터 시작
                size: ITEMS_PER_PAGE,
                ...cleanFilters
            };
            
            const data = await reservationApi.getAdminReservations(params);
            
            setReservations(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);
        } catch (err) {
            setError('예약 데이터를 불러오는 중 오류가 발생했습니다.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [currentPage, filters]);

    // 필터/검색/페이지 변경 시 데이터 재호출
    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleSearch = () => {
        setCurrentPage(1);
        fetchReservations();
    };

    const resetFilters = () => {
        setFilters({ keyword: '', status: '', teamId: '', startDate: '', endDate: '' });
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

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

            <div className="mb-8">
                <SearchFilterBar 
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onSearch={handleSearch}
                    onReset={resetFilters}
                />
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
                                            <Link 
                                                to={`/admin/reservations/${res.id}`}
                                                className="font-mono text-sm text-primary-light hover:text-primary hover:underline transition-all cursor-pointer"
                                            >
                                                {res.reservationCode}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4">
                                            {res.paymentCode ? (
                                                <span className="font-mono text-sm text-gray-300 bg-white/5 px-2 py-1 rounded">
                                                    {res.paymentCode}
                                                </span>
                                            ) : null}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <span className="text-sm text-gray-300">{res.userEmail}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-sm font-semibold text-white">{res.seatCount}</span>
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
