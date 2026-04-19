import React from "react";
import {Icons} from '@/components';

const SearchFilterBar = ({
    filters,
    onFilterChange,
    onSearch,
    onReset,
}) => {
    const statusOptions = [
        { label: '결제대기', value: 'pending' },
        { label: '결제완료', value: 'paid' },
        { label: '환불완료', value: 'refunded' },
        { label: '취소완료', value: 'cancelled' },
        { label: '기간만료', value: 'expired' },
        { label: '결제실패', value: 'failed' }
    ];

    return (
        <div className="bg-dark-surface/80 border border-dark-border/50 rounded-xl p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* 예약 상태 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">예약 상태</label>
                    <select
                        value={filters?.status || ''}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {statusOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">경기 날짜</label>
                    {/* 경기 날짜 */}
                    <input
                        type="date"
                        value={filters?.matchDate || ''}
                        onChange={(e) => onFilterChange('matchDate', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">예약 날짜</label>
                    {/* 예약 날짜 */}
                    <input
                        type="date"
                        value={filters?.reservationDate || ''}
                        onChange={(e) => onFilterChange('reservationDate', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">결제 날짜</label>
                    {/* 결제 날짜 */}
                    <input
                        type="date"
                        value={filters?.paymentDate || ''}
                        onChange={(e) => onFilterChange('paymentDate', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
                <div className="flex gap-3 justify-end md:col-start-2">
                    <button 
                    onClick={onReset} 
                    className="px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all"
                    >
                        초기화
                    </button>
                    <button 
                    onClick={onSearch}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all"
                    >
                        <Icons.search className="w-4 h-4" />
                    필터 적용
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SearchFilterBar;