import { useNavigate } from "react-router-dom"
import logo from "../../../assets/Gemini_Generated_logo22.png";
import { loginActions, loginSelectors } from "../../../store";

const Header = () => {

    const navigate = useNavigate();
    const user = loginSelectors.useUser()

    const NavLink = ({ label, active }) => (
        <a
            href="#"
            className={`${active ? 'text-[#4a7c59] font-bold border-b-2 border-[#4a7c59]' : 'text-stone-600 font-medium'
                } pb-1 hover:text-[#4a7c59] transition-colors`}
        >
            {label}
        </a>
    );

    const handleLogout = () => {
        loginActions.logout()
    }


    return (

        <header className="bg-[#faf6f0] border-b border-stone-200 shadow-sm sticky top-0 z-50">
            <div className="flex justify-between items-center w-full px-6 max-w-7xl mx-auto">
                {/* 로고 영역 */}
                <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate("/")}>
                    <img src={logo} alt="HIT3 Logo" className="w-20 h-20 object-contain group-hover:scale-105 transition-transform" />
                    <div className="text-2xl font-bold font-headline uppercase tracking-tight text-[#4a7c59] group-hover:text-[#3a6346] transition-colors">
                        HIT3
                    </div>
                </div>

                <nav className="md:flex items-center space-x-8">
                    <NavLink label="Schedule" />
                    <NavLink label="Tickets" active />
                    <NavLink label="Venues" />
                </nav>

                <div className="flex items-center gap-4">
                    <button onClick={() => navigate("/my")}
                        className="hidden lg:flex items-center text-stone-600 font-medium hover:text-primary transition-colors">
                        마이페이지
                    </button>
                    <button onClick={() => (user == null ? navigate("/login") : handleLogout())}
                        className={`${user == null ? "bg-[#4a7c59]" : "bg-red-500"} text-white px-6 py-2.5 rounded-lg font-bold hover:opacity-80 transition-opacity uppercase tracking-wide text-sm`}>
                        {user == null ? "로그인" : "로그아웃"}
                    </button>
                </div>
            </div>
        </header>
    )
}
export default Header;