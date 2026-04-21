import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { reservationApi } from '@/apis/reservation';
import SearchFilterBar from '@/components/admins/reservations/SearchFilterBar';
import { AdminContentHeader } from '@/components';

const ReservationIndex = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const ITEMS_PER_PAGE = 15;

    const [filters, setFilters] = useState({
        keyword: '',
        status: '',
        reservationDate: '',
        matchDate: '',
        paymentDate: ''
    });

    const fetchReservations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const cleanFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, value]) => value !== '' && value !== null)
            );
            const params = {
                page: currentPage - 1,
                size: ITEMS_PER_PAGE,
                ...cleanFilters
            };
            
            const data = await reservationApi.getAdminReservations(params);
            setReservations(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);
        } catch (err) {
            setError('데이터를 불러오는 중 오류가 발생했습니다.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [currentPage, filters]);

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
        setFilters({ 
            keyword: '',
            status: '',
            reservationDate: '',
            matchDate: '',
            paymentDate: ''
        });
        setCurrentPage(1);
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
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fade-in-up">
            <AdminContentHeader
                title="예약"
                summery={`총 ${totalElements}건의 예약 내역을 관리합니다.`}
                searchValue={filters.keyword}
                onSearchChange={(val) => handleFilterChange('keyword', val)}
                onSearch={handleSearch}
                searchPlaceholder="예약번호, 결제번호, 이름, 연락처, 이메일 통합 검색"
                isFilterOpen={isFilterOpen}
                onFilterToggle={() => setIsFilterOpen(!isFilterOpen)}
                filterContent={
                    <SearchFilterBar 
                        filters={filters}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={resetFilters}
                    />
                }
            />

            <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl overflow-hidden mt-6 shadow-2xl backdrop-blur-md">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-dark-bg/60 text-gray-400 text-xs font-semibold uppercase tracking-wider border-b border-dark-border/50">
                            <th className="px-6 py-5">ID</th>
                            <th className="px-6 py-5">예약번호</th>
                            <th className="px-6 py-5">결제번호</th>
                            <th className="px-6 py-5">유저 이메일</th>
                            <th className="px-6 py-5 text-center">매수</th>
                            <th className="px-6 py-5 text-center">상태</th>
                            <th className="px-6 py-5">예약일시</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border/30">
                        {loading ? (
                            <tr><td colSpan="7" className="px-6 py-20 text-center text-gray-400">불러오는 중...</td></tr>
                        ) : reservations.length > 0 ? reservations.map((res) => (
                            <tr key={res.id} className="hover:bg-white/[0.03] transition-all">
                                <td className="px-6 py-4 text-sm font-medium text-gray-500">#{res.id}</td>
                                <td className="px-6 py-4 text-sm text-primary-light hover:text-primary underline">
                                    <Link to={`/admin/reservations/${res.id}`}>{res.reservationCode}</Link>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-300 font-mono">{res.paymentCode || '-'}</td>
                                <td className="px-6 py-4 text-sm text-gray-300">{res.userEmail}</td>
                                <td className="px-6 py-4 text-center text-sm text-gray-300">{res.seatCount}</td>
                                <td className="px-6 py-4 text-center">{getStatusBadge(res.status)}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{new Date(res.createdAt).toLocaleString()}</td>
                            </tr>
                        )) : (
                            <tr><td colSpan="7" className="px-6 py-20 text-center text-gray-500">데이터가 없습니다.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default ReservationIndex;