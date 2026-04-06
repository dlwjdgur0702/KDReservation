import { useNavigate, useLocation } from "react-router-dom"
import { loginActions, loginSelectors } from "@/store"
import { useState, useEffect, useMemo } from "react"

const Header = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const user = loginSelectors.useUser()
    const [scrolled, setScrolled] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const navLinks = useMemo(() => [
        { label: "스케줄", path: "/schedule" },
        { label: "예매하기", path: "/tickets" },
        { label: "구장 정보", path: "/stadium" },
    ], [])

    const isActivePath = (path) => {
        return location.pathname === path || location.pathname.startsWith(path + "/")
    }

    const NavLink = ({ label, path, onClick }) => {
        const active = isActivePath(path)

        return (
            <button
                onClick={onClick}
                aria-current={active ? "page" : undefined}
                className={`
                    relative py-2.5 px-4 min-h-[44px] font-semibold text-sm rounded-xl
                    transition-all duration-200 ease-out
                    ${active
                        ? 'text-user-primary bg-user-primary-lighter/50 shadow-sm'
                        : 'text-stone-600 hover:text-user-primary hover:bg-user-primary-lighter/30'
                    }
                `}
            >
                <span className="relative z-10">{label}</span>
                {active && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-6 h-1 bg-user-primary rounded-full shadow-sm shadow-user-primary/40" />
                )}
            </button>
        )
    }

    return (
        <header className="sticky top-0 z-50 bg-user-bg">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center px-6 lg:px-8 h-20">

                    {/* Logo Section */}
                    <div
                        className="flex items-center gap-3 cursor-pointer group/logo"
                        onClick={() => navigate("/")}
                    >
                        <div className="relative w-14 h-14 bg-gradient-to-br from-user-primary-lighter to-user-primary-accent rounded-2xl flex items-center justify-center border border-user-primary/30 group-hover/logo:scale-105 group-hover/logo:border-user-primary/50 transition-all duration-300 shadow-sm">
                            <span className="text-2xl font-black text-user-primary">
                                H
                            </span>
                        </div>
                        <div className="hidden sm:flex flex-col">
                            <span className="text-lg font-bold text-stone-800 tracking-tight">
                                HIT3
                            </span>
                            <span className="text-[10px] font-semibold text-stone-400 tracking-wider uppercase">
                                Reservation
                            </span>
                        </div>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-2" aria-label="메인 네비게이션">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.label}
                                label={link.label}
                                path={link.path}
                                onClick={() => navigate(link.path)}
                            />
                        ))}
                    </nav>

                    {/* Right Section */}
                    <div className="flex items-center gap-3">
                        {/* My Page Button */}
                        <button
                            onClick={() => navigate("/my")}
                            className="hidden lg:flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:text-user-primary hover:bg-user-primary-lighter rounded-xl transition-all duration-200 group/mypage"
                        >
                            <svg className="w-5 h-5 text-stone-400 group-hover/mypage:text-user-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span>마이페이지</span>
                        </button>

                        {/* Login/Logout Button */}
                        <button
                            onClick={() => user == null ? navigate("/login") : loginActions.logout()}
                            className={`
                                flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl
                                transition-all duration-200
                                ${user == null
                                    ? 'bg-user-primary text-white hover:bg-user-primary-hover shadow-md shadow-user-primary/20 hover:shadow-lg hover:shadow-user-primary/30'
                                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-700'
                                }
                            `}
                        >
                            {user == null ? (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                    </svg>
                                    로그인
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    로그아웃
                                </>
                            )}
                        </button>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden p-2.5 text-stone-600 hover:text-user-primary hover:bg-user-primary-lighter rounded-xl transition-all duration-200"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {mobileMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden border-t border-stone-200 bg-user-bg pb-4 animate-in slide-in-from-top">
                        <nav className="flex flex-col px-6 py-4 space-y-2" aria-label="모바일 네비게이션">
                            {navLinks.map((link) => {
                                const active = isActivePath(link.path)
                                return (
                                    <button
                                        key={link.label}
                                        onClick={() => {
                                            navigate(link.path)
                                            setMobileMenuOpen(false)
                                        }}
                                        aria-current={active ? "page" : undefined}
                                        className={`
                                            text-left py-3.5 px-4 min-h-[48px] rounded-xl font-semibold transition-all duration-200
                                            ${active
                                                ? 'bg-user-primary-lighter text-user-primary shadow-sm'
                                                : 'text-stone-600 hover:bg-user-primary-lighter/20 hover:text-user-primary'
                                            }
                                        `}
                                    >
                                        <span className="flex items-center justify-between">
                                            <span>{link.label}</span>
                                            {active && (
                                                <span className="w-1.5 h-1.5 bg-user-primary rounded-full" />
                                            )}
                                        </span>
                                    </button>
                                )
                            })}
                            <button
                                onClick={() => {
                                    navigate("/my")
                                    setMobileMenuOpen(false)
                                }}
                                className="text-left py-3.5 px-4 min-h-[48px] text-stone-600 hover:bg-user-primary-lighter/20 hover:text-user-primary rounded-xl font-semibold transition-all duration-200"
                            >
                                마이페이지
                            </button>
                        </nav>
                    </div>
                )}
            </div>

            {/* Bottom accent line */}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-user-primary to-transparent" />
        </header>
    )
}

export default Header
