

const AdminContentHeader = ({title, summery, buttonName, onClick}) => {
    return (
        <header className="mb-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
                        {title} <span className="text-primary">관리</span>
                    </h1>
                    <p className="text-slate-400 text-sm">
                        {summery}
                    </p>
                </div>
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

            {/* 구분선 */}
            <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        </header>
    )
}

export default AdminContentHeader