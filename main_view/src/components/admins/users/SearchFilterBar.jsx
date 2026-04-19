import {Icons} from '@/components';

const SearchFilterBar = ({
    filters,
    onFilterChange,
    onSearch,
    onReset,
}) => {
    const providers = [ 'GOOGLE', 'KAKAO', 'LOCAL' ]
    const statusz = [ 'ACTIVE', 'DORMANT', 'WITHDRAWN' ]

    
    return (
        <div className="bg-dark-surface/80 border border-dark-border/50 rounded-xl p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* 홈팀 필터 */}
                {/* <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">홈팀</label>
                    <select
                        value={filters?.homeTeamId || ''}
                        onChange={(e) => onFilterChange('homeTeamId', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {teams.map(team => (
                            <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                    </select>
                </div> */}

                {/* 프로바이더 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">제공자</label>
                    <select
                        value={filters?.provider || ''}
                        onChange={(e) => onFilterChange('provider', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {providers.map(provider => (
                            <option key={provider} value={provider}>{provider}</option>
                        ))}
                    </select>
                </div>

                {/* 상태 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">상태</label>
                    <select
                        value={filters?.status || ''}
                        onChange={(e) => onFilterChange('status', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {statusz.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* 가입일 범위 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">가입일 시작</label>
                    <input
                        type="datetime-local"
                        value={filters?.createdAfter || ''}
                        onChange={(e) => onFilterChange('createdAfter', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">가입일 종료</label>
                    <input
                        type="datetime-local"
                        value={filters?.createdBefore || ''}
                        onChange={(e) => onFilterChange('createdBefore', e.target.value)}
                        className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
            </div>

            {/* 버튼 */}
            <div className="flex gap-3 justify-end md:col-start-2">
                <button
                    type="button"
                    onClick={onReset}
                    className="px-5 py-2.5 border border-dark-border text-gray-300 rounded-lg hover:border-gray-500 hover:text-white text-sm transition-all"
                >
                    초기화
                </button>
                <button
                    type="button"
                    onClick={onSearch}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-primary-hover text-white rounded-lg hover:shadow-lg hover:shadow-primary/25 text-sm transition-all"
                >
                    <Icons.search className="w-4 h-4" />
                    필터 적용
                </button>
            </div>
        </div>
    );
};

export default SearchFilterBar;
