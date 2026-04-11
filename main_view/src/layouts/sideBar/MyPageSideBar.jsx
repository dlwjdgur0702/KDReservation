import React from "react";
import Icons from "../../components/common/Icons"

const MyPageSideBar = ({ children }) => {
    return (
        <div className="flex w-full">
            <aside className="h-[calc(100vh-64px)] w-64 fixed left-0 top-16 bg-slate-50 flex flex-col py-6 px-4 border-r border-slate-200">

                {/*상단 프로필 영역*/}
                <div className="mb-8 px-2">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-[#84b179] flex items-center justify-center text-[#1b4317]">
                            <span className="material-symbols-outlined">HIT3</span>
                        </div>
                        <div>
                            <h2 className="font-bold text-emerald-800 leading-tight">My Page</h2>
                        </div>
                    </div>

                    {/*메뉴 영역*/}
                    <nav className="flex-1 space-y-1">
                        {/*예매 내역 (Active)*/}
                        <a className="flex items-center gap-3 py-3 px-4
                        text-emerald-900 font-bold border-r-4 border-emerald-700 bg-emerald-50/50" href="/my">
                            <Icons.calendar />
                            <span>예매 내역</span>

                        </a>

                        <a className="flex items-center gap-3 py-3 px-4 text-slate-500 hover:bg-emerald-50 
                            hover:text-emerald-700 transition-all" href="/my/profile">
                            <Icons.user />
                            <span>개인 정보</span>
                        </a>
                    </nav>
                </div>
                {/* 하단 추가 메뉴가 필요하면 여기에 작성 */}
            </aside>
            {/* 본문 영역 여백 처리 */}
            <main className="ml-64 w-full">
                {children}
            </main>
        </div>
    )
};

export default MyPageSideBar;

