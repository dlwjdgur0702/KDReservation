import React from "react";
import { NavLink } from "react-router-dom";
import Icons from "../../components/common/Icons";

const MyPageSideBar = ({ children }) => {
    // NavLink 활성화 시 적용할 스타일
    const activeClass = "flex items-center gap-3 py-3 px-5 text-user-primary font-bold border-r-4 border-user-primary bg-user-primary-lighter/30 transition-all";
    const inactiveClass = "flex items-center gap-3 py-3 px-5 text-slate-500 hover:bg-user-primary-lighter/10 hover:text-user-primary transition-all";

    return (
        <div className="flex w-full items-start bg-user-bg min-h-screen">
            {/* 
                sticky를 사용하여 헤더 아래에 고정되게 함. 
                일반적으로 헤더 높이가 64px(h-16)이므로 top-16을 적용합니다.
            */}
            <aside className="sticky top-16 h-[calc(100vh-64px)] w-64 bg-stone-100 border-r border-slate-200 py-8 shadow-sm">
                {/*상단 프로필 영역*/}
                <div className="mb-8 px-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-user-primary flex items-center justify-center text-white shadow-md shadow-user-primary/20">
                            <span className="font-black text-lg">H3</span>
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-800 text-lg">마이페이지</h2>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Dashboard</p>
                        </div>
                    </div>

                    {/*메뉴 영역*/}
                    <nav className="space-y-2">

                        <NavLink 
                            to="/my/profile" 
                            className={({ isActive }) => isActive ? activeClass : inactiveClass}
                        >
                            <Icons.users className="w-5 h-5" />
                            <span>개인 정보</span>
                        </NavLink>

                         <NavLink 
                            to="/my/reservation" 
                            className={({ isActive }) => isActive ? activeClass : inactiveClass}
                        >
                            <Icons.calendar className="w-5 h-5" />
                            <span>예매 내역</span>
                        </NavLink>

                    </nav>
                </div>
                {/* 하단 추가 메뉴가 필요하면 여기에 작성 */}
            </aside>
            {/* 본문 영역 */}
            <main className="flex-1 w-full p-8">
                {children}
            </main>
        </div>
    )
};

export default MyPageSideBar;
