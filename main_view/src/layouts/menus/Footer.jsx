const Footer = () => {
    const footerLinks = [
        { label: "회사소개", hover: false },
        { label: "이용약관", hover: false },
        { label: "개인정보 처리방침", hover: false, bold: true },
        { label: "고객센터", hover: false },
    ]

    const socialLinks = [
        { name: "instagram", icon: "ig" },
        { name: "youtube", icon: "yt" },
        { name: "twitter", icon: "tw" },
    ]

    return (
        <footer className="bg-user-bg border-t border-stone-200">
            {/* Top decorative line */}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-user-primary to-transparent" />

            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">

                    {/* Brand Section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-user-primary-lighter to-user-primary-accent rounded-xl flex items-center justify-center border border-user-primary/30 shadow-sm">
                                <span className="text-xl font-black text-user-primary">
                                    H
                                </span>
                            </div>
                            <div>
                                <span className="text-lg font-bold text-stone-800">
                                    HIT3
                                </span>
                                <p className="text-xs text-stone-400 font-medium">Reservation</p>
                            </div>
                        </div>
                        <p className="text-sm text-stone-500 leading-relaxed max-w-xs">
                            예매부터 관람까지, 특별한 순간을 위한 프리미엄 예매 서비스.
                        </p>
                    </div>

                    {/* Navigation Links */}
                    <div className="flex flex-col items-center">
                        <nav className="flex flex-wrap justify-center gap-6">
                            {footerLinks.map((link, index) => (
                                <button
                                    key={index}
                                    className={`
                                        text-sm font-medium transition-all duration-200
                                        ${link.bold
                                            ? 'text-stone-800 font-bold'
                                            : 'text-stone-500 hover:text-user-primary'
                                        }
                                        hover:underline underline-offset-4 decoration-user-primary/50
                                    `}
                                >
                                    {link.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Contact & Social */}
                    <div className="space-y-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-bold text-user-primary tracking-wider uppercase">
                                Contact
                            </span>
                            <div className="h-px w-8 bg-user-primary" />
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-sm text-stone-600">
                                <span className="text-stone-400">이메일:</span>{" "}
                                <span className="text-stone-700 font-medium">support@hit3.com</span>
                            </p>
                            <p className="text-sm text-stone-600">
                                <span className="text-stone-400">전화:</span>{" "}
                                <span className="text-stone-700 font-medium">1588-0000</span>
                            </p>
                        </div>

                        {/* Social Links */}
                        <div className="flex justify-end gap-2 pt-2">
                            {socialLinks.map((social) => (
                                <button
                                    key={social.name}
                                    className="w-9 h-9 bg-user-card hover:bg-user-primary-lighter border border-stone-200 hover:border-user-primary/50 rounded-lg flex items-center justify-center transition-all duration-200 group/social"
                                >
                                    <span className="text-xs font-bold text-stone-400 group-hover/social:text-user-primary">
                                        {social.icon.toUpperCase()}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-10 pt-6 border-t border-stone-200">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <p className="text-xs text-stone-400">
                            © 2026 HIT3 Reservation. All rights reserved.
                        </p>

                        {/* Status Badge */}
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-user-primary-lighter rounded-full border border-user-primary/30">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-user-primary opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-user-primary" />
                            </span>
                            <span className="text-xs font-semibold text-user-primary">서비스 정상</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom accent line */}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-user-primary to-transparent" />
        </footer>
    )
}

export default Footer
