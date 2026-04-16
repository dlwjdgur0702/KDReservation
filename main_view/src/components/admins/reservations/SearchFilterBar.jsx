import React, { useEffect } from "react";
import { Search, RotateCcw } from "lucide-react";
import { teamSelectors } from "@/store/team/selectors";
import { teamActions } from "@/store/team/actions";

const SearchFilterBar = ({
    filters,
    onFilterChange,
    onSearch,
    onReset,
}) => {
    const statusOptions = ['결제대기', '결제완료', '환불완료', '취소완료', '기간만료', '결제실패'];
    const teams = teamSelectors.useTeams();

    useEffect(() => {
        // 팀 목록이 비어있으면 서버에서 불러옴
        if (teams.length === 0) {
            teamActions.fetchTeams();
        }
    }, [teams.length]);

    return (
        <div className="bg-dark-surface/80 border border-dark-border/50 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
            <div className="flex flex-col gap-6">
                {/* 1. 상단: 키워드 검색바 */}
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                        type="text"
                        placeholder="예약 번호 또는 예매자명을 입력하세요"
                        value={filters?.keyword || ''}
                        onChange={(e) => onFilterChange('keyword', e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                        className="w-full pl-12 pr-4 py-3.5 bg-dark-bg/50 border border-dark-border rounded-xl text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>

                {/* 2. 중단: 상세 필터 (그리드) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* 상태 필터 */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">예약 상태</label>
                        <select
                            value={filters?.status || ''}
                            onChange={(e) => onFilterChange('status', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-xl text-white text-sm focus:border-primary outline-none transition-all appearance-none"
                        >
                            <option value="">전체 상태</option>
                            {statusOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>

                    {/* 팀 필터 (동적 데이터 적용) */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">상대 팀</label>
                        <select
                            value={filters?.teamId || ''}
                            onChange={(e) => onFilterChange('teamId', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-xl text-white text-sm focus:border-primary outline-none transition-all appearance-none"
                        >
                            <option value="">전체 팀</option>
                            {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* 시작일 필터 */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">예약 시작일</label>
                        <input
                            type="date"
                            value={filters?.startDate || ''}
                            onChange={(e) => onFilterChange('startDate', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-xl text-white text-sm focus:border-primary outline-none transition-all"
                        />
                    </div>

                    {/* 종료일 필터 */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">예약 종료일</label>
                        <input
                            type="date"
                            value={filters?.endDate || ''}
                            onChange={(e) => onFilterChange('endDate', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-xl text-white text-sm focus:border-primary outline-none transition-all"
                        />
                    </div>
                </div>

                {/* 3. 하단: 버튼 영역 */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-dark-border/30">
                    <button
                        onClick={onReset}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 font-bold rounded-xl transition-all border border-white/10"
                    >
                        <RotateCcw className="w-4 h-4" />
                        초기화
                    </button>
                    <button
                        onClick={onSearch}
                        className="flex items-center gap-2 px-8 py-2.5 bg-primary hover:bg-primary-dark text-dark-bg font-black rounded-xl transition-all shadow-lg shadow-primary/10"
                    >
                        <Search className="w-4 h-4" />
                        검색하기
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SearchFilterBar;
