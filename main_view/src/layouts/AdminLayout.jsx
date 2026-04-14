import { useState } from "react";
import { NavLink } from "react-router-dom";
import { loginActions } from "@/store/login/actions.ts";

// SVG 아이콘 컴포넌트
const Icons = {
    dashboard: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
            />
        </svg>
    ),
    teams: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
            />
        </svg>
    ),
    stadium: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h19.5M2.25 19.5h19.5M2.25 9l9-6.75 9 6.75m-18 6L12 12.75l9 2.25"
            />
        </svg>
    ),
    schedule: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z"
            />
        </svg>
    ),
    users: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
            />
        </svg>
    ),
    reservations: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"
            />
        </svg>
    ),
    payments: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"
            />
        </svg>
    ),
    menu: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
        </svg>
    ),
    close: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
            />
        </svg>
    ),
    logout: (props) => (
        <svg
            {...props}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v3.75m0 6H9m9-6h9m-9 6v6m-3-3h.01M12 12h4.5M4.5 12h3m6-4.5v12"
            />
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 15l3-3m0 0l-3-3m3 3H4.5"
            />
        </svg>
    ),
};

const AdminLayout = ({ children }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const handleLogout = async () => {
        if (window.confirm("로그아웃 하시겠습니까?")) {
            await loginActions.logout();
        }
    };

    const menuItems = [
        { path: "/admin/dash", label: "대시보드", icon: Icons.dashboard },
        { path: "/admin/users", label: "회원 관리", icon: Icons.users },
        { path: "/admin/reservations", label: "예약 관리", icon: Icons.reservations },
        { path: "/admin/teams", label: "팀 관리", icon: Icons.teams },
        { path: "/admin/stadiums", label: "구장 관리", icon: Icons.stadium },
        { path: "/admin/schedules", label: "경기 일정", icon: Icons.schedule },
    ];

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-dark-bg via-slate-900 to-dark-bg dark">
            {/* Sidebar */}
            <aside
                className={`
                    flex flex-col bg-dark-surface/95 backdrop-blur-md border-r border-dark-border/50
                    transition-all duration-300 ease-in-out
                    ${isCollapsed ? "w-20" : "w-64"}
                `}>
                {/* Logo/Header */}
                <div className="p-6 border-b border-dark-border/50">
                    <div className="flex items-center justify-between">
                        {!isCollapsed && (
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center shadow-lg shadow-primary/20">
                                    <span className="text-white font-bold text-lg">
                                        H
                                    </span>
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-white">
                                        HIT3
                                    </h1>
                                    <p className="text-xs text-gray-400">
                                        Admin Panel
                                    </p>
                                </div>
                            </div>
                        )}
                        {isCollapsed && (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center shadow-lg shadow-primary/20 mx-auto">
                                <span className="text-white font-bold text-lg">
                                    H
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 overflow-y-auto">
                    <ul className="space-y-1">
                        {menuItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) => `
                                        flex items-center gap-3 px-4 py-3 rounded-xl
                                        transition-all duration-200 group relative
                                        ${
                                            isActive
                                                ? "bg-gradient-to-r from-primary/20 to-primary/10 text-primary shadow-lg shadow-primary/10"
                                                : "text-gray-400 hover:text-white hover:bg-dark-border/30"
                                        }
                                    `}>
                                    {/* Active indicator */}
                                    {({ isActive }) => (
                                        <>
                                            {isActive && (
                                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-primary to-primary-hover rounded-r-full" />
                                            )}
                                            <item.icon
                                                className={`
                                                    w-5 h-5 flex-shrink-0 transition-all duration-200
                                                    ${isActive ? "scale-110" : "group-hover:scale-105"}
                                                `}
                                            />
                                            {!isCollapsed && (
                                                <span className="font-medium whitespace-nowrap">
                                                    {item.label}
                                                </span>
                                            )}
                                            {/* Hover glow effect */}
                                            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                        </>
                                    )}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* User Profile Section */}
                {!isCollapsed && (
                    <div className="p-4 border-t border-dark-border/50">
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-bg/50">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-light to-primary flex items-center justify-center">
                                <span className="text-white font-semibold text-sm">
                                    AD
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">
                                    관리자
                                </p>
                                <p className="text-xs text-gray-400 truncate">
                                    admin@hit3.com
                                </p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
                                title="로그아웃">
                                <Icons.logout className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Collapse Toggle & Footer */}
                <div className="p-4 border-t border-dark-border/50">
                    {isCollapsed && (
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 mb-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
                            title="로그아웃">
                            <Icons.logout className="w-5 h-5" />
                        </button>
                    )}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-border/30 transition-all duration-200">
                        {isCollapsed ? (
                            <Icons.menu className="w-5 h-5" />
                        ) : (
                            <>
                                <Icons.close className="w-5 h-5" />
                                <span className="text-sm">접기</span>
                            </>
                        )}
                    </button>
                    {!isCollapsed && (
                        <p className="text-center text-xs text-gray-500 mt-3">
                            © 2024 KD Reservation
                        </p>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                {/* Top gradient decoration */}
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
                <div className="relative">{children}</div>
            </main>
        </div>
    );
};

export default AdminLayout;
