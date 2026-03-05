import { NavLink } from 'react-router-dom';

const AdminLayout = ({ children }) => {
    const menuItems = [
        { path: '/admin/dash', label: '대시보드', icon: '📊' },
        { path: '/admin/teams', label: '팀 관리', icon: '⚽' },
        { path: '/admin/stadiums', label: '경기장 관리', icon: '🏟️' },
        { path: '/admin/schedules', label: '경기 일정', icon: '📅' },
        { path: '/admin/users', label: '사용자 관리', icon: '👥' },
        { path: '/admin/reservations', label: '예약 관리', icon: '🎫' },
        { path: '/admin/payments', label: '결제 관리', icon: '💳' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white flex flex-col border-r border-gray-200">
                {/* Logo/Header */}
                <div className="p-6 border-b border-gray-200">
                    <h1 className="text-2xl font-bold text-primary">HIT3</h1>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4">
                    <ul className="space-y-2">
                        {menuItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                                            isActive
                                                ? 'bg-primary text-white shadow-md'
                                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                        }`
                                    }
                                >
                                    <span className="text-lg">{item.icon}</span>
                                    <span className="font-medium">{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 text-gray-400 text-sm">
                    <p>© 2024 KD Reservation</p>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    );
};

export default AdminLayout;
