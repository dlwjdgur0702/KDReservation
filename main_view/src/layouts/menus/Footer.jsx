const Footer = () => {
    return (

        <footer className="bg-slate-100 px-8 py-6 text-sm flex flex-col md:flex-row justify-between items-center">
            <nav className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-stone-500 font-medium">
                <button className="hover:text-stone-800 transition-colors">회사소개</button>
                <button className="hover:text-stone-800 transition-colors underline underline-offset-4 decoration-stone-300">이용약관</button>
                <button className="hover:text-stone-800 transition-colors font-bold text-stone-700">개인정보 처리방침</button>
                <button className="hover:text-stone-800 transition-colors">고객센터</button>
            </nav>
            <p className="text-slate-500">Copyright ©2026 KD Reservation All rights reserved.</p>
        </footer>

    )
}
export default Footer;