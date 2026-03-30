import { useState } from 'react';
import { Icons } from '@/components';

const SearchBar = ({ onSearch, placeholder = '검색어를 입력하세요...' }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        onSearch?.(query);
    };

    const handleClear = () => {
        setSearchQuery('');
        onSearch?.('');
    };

    return (
        <div className={`relative transition-all duration-300 ${isFocused ? 'scale-[1.01]' : ''}`}>
            {/* Background glow effect */}
            <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 blur-xl transition-opacity duration-300 ${isFocused ? 'opacity-100' : 'opacity-0'}`} />

            <div className={`relative flex items-center gap-3 bg-dark-surface/90 backdrop-blur-sm border-2 rounded-2xl transition-all duration-300 ${isFocused ? 'border-primary/60 shadow-xl shadow-primary/20' : 'border-dark-border/60 hover:border-dark-border'}`}>
                {/* Search icon with pulse animation when focused */}
                <div className="flex items-center justify-center w-12 h-12 ml-2">
                    <div className={`relative ${isFocused ? 'animate-pulse' : ''}`}>
                        <Icons.search className={`w-5 h-5 transition-colors duration-300 ${isFocused ? 'text-primary' : 'text-gray-500'}`} />
                        {isFocused && (
                            <div className="absolute inset-0 bg-primary/30 blur-md rounded-full" />
                        )}
                    </div>
                </div>

                {/* Input field */}
                <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearch}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={placeholder}
                    className="flex-1 h-12 bg-transparent text-white placeholder-gray-500 outline-none text-base"
                />

                {/* Clear button */}
                {searchQuery && (
                    <button
                        onClick={handleClear}
                        className="flex items-center justify-center w-8 h-8 mr-2 rounded-lg bg-dark-bg/50 hover:bg-dark-bg text-gray-400 hover:text-white transition-all duration-200 hover:scale-110"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}

                {/* Keyboard shortcut hint */}
                {!searchQuery && !isFocused && (
                    <div className="hidden md:flex items-center gap-1 px-3 py-1 mr-3 rounded-lg bg-dark-bg/50 border border-dark-border/30">
                        <kbd className="text-xs text-gray-500 font-mono">⌘K</kbd>
                    </div>
                )}
            </div>

            {/* Decorative corner accents */}
            <div className="absolute -top-px -left-px w-6 h-6 border-t-2 border-l-2 border-primary/50 rounded-tl-xl transition-opacity duration-300" style={{ opacity: isFocused ? 1 : 0 }} />
            <div className="absolute -bottom-px -right-px w-6 h-6 border-b-2 border-r-2 border-primary/50 rounded-br-xl transition-opacity duration-300" style={{ opacity: isFocused ? 1 : 0 }} />
        </div>
    );
};

export default SearchBar;
