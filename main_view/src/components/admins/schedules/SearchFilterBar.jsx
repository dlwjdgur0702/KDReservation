import {Icons} from '@/components';
import { scheduleSelectors } from '@/store';

const SearchFilterBar = ({
    filters,
    onFilterChange,
    onSearch,
    onReset,
    teams = [],
    stadiums = [],
    inlineMode = false
}) => {
    // inlineMode일 때 간단한 필터만 표시
    if (inlineMode) {
        return (
            <div className="bg-dark-surface/80 border border-dark-border/50 rounded-xl p-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    {/* 홈팀 필터 */}
                    <div className="space-y-2">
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
                    </div>

                    {/* 어웨이팀 필터 */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">어웨이팀</label>
                        <select
                            value={filters?.awayTeamId || ''}
                            onChange={(e) => onFilterChange('awayTeamId', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                        >
                            <option value="">전체</option>
                            {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* 경기장 필터 */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">경기장</label>
                        <select
                            value={filters?.stadiumId || ''}
                            onChange={(e) => onFilterChange('stadiumId', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                        >
                            <option value="">전체</option>
                            {stadiums.map(stadium => (
                                <option key={stadium.id} value={stadium.id}>{stadium.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* 경기일 범위 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">경기일 시작</label>
                        <input
                            type="datetime-local"
                            value={filters?.matchDateFrom || ''}
                            onChange={(e) => onFilterChange('matchDateFrom', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">경기일 종료</label>
                        <input
                            type="datetime-local"
                            value={filters?.matchDateTo || ''}
                            onChange={(e) => onFilterChange('matchDateTo', e.target.value)}
                            className="w-full px-4 py-2.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        />
                    </div>
                </div>

                {/* 버튼 */}
                <div className="flex gap-3">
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
    }

    return (
        <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl p-6 space-y-5">
            {/* 키워드 검색 */}
            {/* <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">키워드 검색</label>
                <div className="relative">
                    <Icons.search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        value={filters.keyword}
                        onChange={(e) => onFilterChange('keyword', e.target.value)}
                        placeholder="키워드 또는 제목으로 검색..."
                        className="w-full pl-12 pr-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        onKeyPress={(e) => e.key === 'Enter' && onSearch()}
                    />
                </div>
            </div> */}

            {/* 필터 옵션 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 홈팀 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">홈팀</label>
                    <select
                        value={filters.homeTeamId || ''}
                        onChange={(e) => onFilterChange('homeTeamId', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {teams.map(team => (
                            <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                    </select>
                </div>

                {/* 어웨이팀 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">어웨이팀</label>
                    <select
                        value={filters.awayTeamId || ''}
                        onChange={(e) => onFilterChange('awayTeamId', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {teams.map(team => (
                            <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                    </select>
                </div>

                {/* 경기장 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">경기장</label>
                    <select
                        value={filters.stadiumId || ''}
                        onChange={(e) => onFilterChange('stadiumId', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {stadiums.map(stadium => (
                            <option key={stadium.id} value={stadium.id}>{stadium.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* 생성일 범위 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">생성일 시작</label>
                    <input
                        type="datetime-local"
                        value={filters.createdAfter || ''}
                        onChange={(e) => onFilterChange('createdAfter', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">생성일 종료</label>
                    <input
                        type="datetime-local"
                        value={filters.createdBefore || ''}
                        onChange={(e) => onFilterChange('createdBefore', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
            </div>

            {/* 경기일 범위 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">경기일 시작</label>
                    <input
                        type="datetime-local"
                        value={filters.matchDateFrom || ''}
                        onChange={(e) => onFilterChange('matchDateFrom', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">경기일 종료</label>
                    <input
                        type="datetime-local"
                        value={filters.matchDateTo || ''}
                        onChange={(e) => onFilterChange('matchDateTo', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
            </div>

            {/* 정렬 옵션 & 버튼 */}
            <div className="flex flex-col md:flex-row gap-4 items-end md:items-center justify-between">
                <div className="flex gap-4">
                    {/* 정렬 필드 */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 mx-3">정렬</label>
                        <select
                            value={filters.sort}
                            onChange={(e) => onFilterChange('sort', e.target.value)}
                            className="px-4 py-2 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                        >
                            <option value="createdAt">생성일</option>
                            <option value="matchDate">경기일</option>
                        </select>
                    </div>

                    {/* 정렬 방향 */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 mx-3">순서</label>
                        <button
                            type="button"
                            onClick={() => onFilterChange('desc', !filters.desc)}
                            className={`px-4 py-2 border rounded-xl transition-all ${
                                filters.desc
                                    ? 'bg-primary/20 border-primary text-primary'
                                    : 'bg-dark-bg/50 border-dark-border text-gray-400'
                            }`}
                        >
                            {filters.desc ? '▼ 내림차순' : '▲ 오름차순'}
                        </button>
                    </div>
                </div>

                {/* 버튼 그룹 */}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onReset}
                        className="px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all"
                    >
                        초기화
                    </button>
                    <button
                        type="button"
                        onClick={onSearch}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all"
                    >
                        <Icons.search className="w-5 h-5" />
                        검색
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SearchFilterBar;
