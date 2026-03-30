
const AdminContentHeader = ({title, summery, buttonName, onClick, searchValue, onSearchChange, onSearch, searchPlaceholder = "검색어를 입력하세요", isFilterOpen, onFilterToggle, filterContent, dropdownComponent}) => {
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && onSearch) {
            onSearch();
        }
    };

    return (
        <header className="mb-10">
            {/* 상단: 타이틀과 버튼 */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
                        {title} <span className="text-primary">관리</span>
                    </h1>
                    <p className="text-slate-400 text-sm">
                        {summery}
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {dropdownComponent}
                    {
                        buttonName != null ?
                        <button
                            onClick={onClick}
                            className="group relative px-6 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-lg transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 active:translate-y-0"
                        >
                            <span className="flex items-center gap-2">
                                <svg className="w-5 h-5 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                                </svg>
                                {buttonName}
                            </span>
                            <div className="absolute inset-0 rounded-lg bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button> : <></>
                    }
                </div>
            </div>

            {/* 검색창과 필터 버튼 */}
            {onSearchChange && (
                <div className="mb-6 space-y-4">
                    <div className="flex items-center gap-3 max-w-2xl">
                        <div className="relative group flex-1">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/5 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <div className="relative flex items-center bg-dark-surface/80 border border-dark-border/50 rounded-xl overflow-hidden transition-all duration-300 group-hover:border-primary/30 group-hover:shadow-lg group-hover:shadow-primary/10">
                                <svg className="w-5 h-5 text-gray-400 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    value={searchValue || ''}
                                    onChange={(e) => onSearchChange(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder={searchPlaceholder}
                                    className="flex-1 w-full px-4 py-3 bg-transparent border-none outline-none text-white placeholder:text-gray-500"
                                />
                                {onSearch && searchValue && (
                                    <button
                                        onClick={() => onSearch()}
                                        className="mr-2 px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary text-sm font-semibold rounded-lg transition-all duration-200"
                                    >
                                        검색
                                    </button>
                                )}
                            </div>
                        </div>
                        {onFilterToggle && (
                            <button
                                onClick={onFilterToggle}
                                className={`relative px-5 py-3 rounded-xl transition-all duration-300 font-semibold flex items-center gap-2 ${
                                    isFilterOpen
                                        ? 'bg-primary text-white shadow-lg shadow-primary/30'
                                        : 'bg-dark-surface/80 border border-dark-border/50 text-gray-300 hover:border-primary/30 hover:text-white'
                                }`}
                            >
                                <svg className={`w-5 h-5 transition-transform duration-300 ${isFilterOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                                </svg>
                                필터
                                {isFilterOpen && (
                                    <div className="absolute inset-0 rounded-xl bg-white/10" />
                                )}
                            </button>
                        )}
                    </div>

                    {/* 상세 필터 영역 */}
                    {isFilterOpen && filterContent && (
                        <div className="animate-slide-down">
                            {filterContent}
                        </div>
                    )}
                </div>
            )}

            {/* 구분선 */}
            <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </header>
    )
}

export default AdminContentHeader