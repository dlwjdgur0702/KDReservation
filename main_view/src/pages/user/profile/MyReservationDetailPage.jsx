import { Icons, Button } from "@/components";
import ScrollToTop from "@/router/ScrollToTop";
import { ticketActions } from "@/store/ticket/action";
import { ticketSelectors } from "@/store/ticket/selectors";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { formatDateTime } from "@/utils/dateUtil"; // 가정: 가격/날짜 포맷 유틸리티
import { getQRCode } from "@/apis/ticket";

const MyReservationDetailPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const reservation = location.state;

    // 티켓 정보 가져오기
    const tickets = ticketSelectors.useTickets();
    const loading = ticketSelectors.useLoading();
    const error = ticketSelectors.useError();

    useEffect(() => {
        if (reservation?.id) {
            ticketActions.getMyTickets(reservation.id);
        }
    }, [reservation]);

    if (!reservation) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <p className="text-slate-500 mb-4">예약 정보를 찾을 수 없습니다.</p>
                <Button onClick={() => navigate(-1)}>뒤로 가기</Button>
            </div>
        );
    }
    
    // 상태별 컬러 매핑
    const statusStyles = {
        CONFIRMED: "bg-emerald-100 text-emerald-700 border-emerald-200",
        PENDING: "bg-amber-100 text-amber-700 border-amber-200",
        CANCELED: "bg-rose-100 text-rose-700 border-rose-200",
    };

    const statusLabel = {
        CONFIRMED: "예약 확정",
        PENDING: "결제 대기",
        CANCELED: "취소됨",
    };

    // TODO: 컴포넌트로 분리!
    return (
        <div className="max-w-5xl mx-auto px-4 py-8 antialiased font-['Plus_Jakarta_Sans']">
            <ScrollToTop />
            
            {/* 상단 네비게이션 & 헤더 */}
            <header className="mb-8">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors mb-4 group"
                >
                    <div className="p-1 group-hover:-translate-x-1 transition-transform">
                        <Icons.arrowLeft />
                    </div>
                    <span className="text-sm font-bold uppercase tracking-wider">Back to List</span>
                </button>
                
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest border ${statusStyles[reservation.status] || 'bg-slate-100'}`}>
                                {statusLabel[reservation.status] || reservation.status}
                            </span>
                            <span className="text-slate-400 text-sm font-medium">No. {reservation.id}</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black text-[#121c2a] tracking-tight leading-tight">
                            {reservation.matchTitle}
                        </h1>
                    </div>
                    <div className="text-left md:text-right">
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Reservation Date</p>
                        <p className="text-slate-700 font-bold">{new Date(reservation.createdAt).toLocaleString()}</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* 왼쪽: 상세 정보 카드 섹션 */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* 경기 정보 카드 */}
                    <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="bg-[#4a7c59]/5 px-8 py-4 border-b border-[#4a7c59]/10">
                            <h2 className="text-[#4a7c59] text-xs font-black uppercase tracking-[0.2em]">Match Information</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-slate-50 rounded-2xl text-[#4a7c59]">
                                    <Icons.calendar className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-1">Date & Time</p>
                                    <p className="text-slate-800 font-extrabold text-lg">{reservation.matchDate || '2026. 04. 15 (Wed) 18:30'}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-slate-50 rounded-2xl text-[#4a7c59]">
                                    <Icons.mapPinFilled className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-1">Stadium</p>
                                    <p className="text-slate-800 font-extrabold text-lg">{reservation.stadiumName || '인천 SSG 랜더스필드'}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 티켓 정보 섹션 */}
                    <section>
                        <div className="flex items-center justify-between mb-4 px-2">
                            <h2 className="text-[#121c2a] text-lg font-black tracking-tight">My Tickets</h2>
                            <span className="text-slate-400 text-sm font-bold">{tickets?.length || 0} Tickets</span>
                        </div>
                        
                        {loading ? (
                            <div className="bg-white rounded-3xl p-12 flex flex-col items-center justify-center border border-slate-100 shadow-sm">
                                <div className="w-10 h-10 border-4 border-[#4a7c59] border-t-transparent rounded-full animate-spin mb-4"></div>
                                <p className="text-slate-400 font-medium">티켓 정보를 불러오고 있습니다...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {tickets?.map((ticket, idx) => (
                                    <div key={ticket.id || idx} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row">
                                        <div className="bg-[#4a7c59] md:w-40 p-6 flex flex-col items-center justify-center text-white text-center">
                                            <Icons.ticket className="w-8 h-8 mb-2 opacity-50" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Section</p>
                                            <p className="text-xl font-black">{ticket.sectionName}</p>
                                        </div>
                                        <div className="flex-grow p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                                            <div className="grid grid-cols-2 md:flex md:gap-12 gap-6 w-full md:w-auto">
                                                <div>
                                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Row</p>
                                                    <span className="text-emerald-600 text-sm font-black uppercase italic">{ticket.rowName}</span>
                                                </div>
                                                <div>
                                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Seat</p>
                                                    <p className="text-slate-800 font-black text-lg">{ticket.seatNumber}</p>
                                                </div>
                                                <div>
                                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Price</p>
                                                    <p className="text-slate-800 font-black text-lg">₩{ticket.price?.toLocaleString()}</p>
                                                </div>
                                            </div>
                                            
                                            {/* QR Placeholder (PRD 참고) */}
                                            <div className="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                                <div className="w-16 h-16 bg-white border border-slate-200 rounded-lg flex items-center justify-center">
                                                    <img src={getQRCode(ticket.id)} alt="qr" />
                                                    {/* <Icons.oauth className="w-8 h-8 text-slate-300" /> */}
                                                </div>
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">View QR</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {error && <p className="mt-4 text-center text-rose-500 font-bold text-sm">{error}</p>}
                    </section>
                </div>

                {/* 오른쪽: 결제 요약 섹션 */}
                <div className="space-y-6">
                    <section className="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-200/60 p-8 sticky top-8">
                        <h2 className="text-[#121c2a] text-xl font-black tracking-tight mb-6">Payment Summary</h2>
                        
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                                <span className="text-slate-500 font-medium">Ticket Amount</span>
                                <span className="text-slate-800 font-bold">₩{reservation.totalAmount?.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                                <span className="text-slate-500 font-medium">Discount</span>
                                <span className="text-emerald-600 font-bold">- ₩0</span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-[#121c2a] font-black text-lg">Total</span>
                                <span className="text-[#4a7c59] font-black text-2xl">₩{reservation.totalAmount?.toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-4 mb-8">
                            <div className="flex items-center gap-3 text-slate-400 mb-2">
                                <Icons.check className="w-4 h-4" />
                                <span className="text-[11px] font-black uppercase tracking-widest">Payment Method</span>
                            </div>
                            <p className="text-slate-700 font-bold ml-7">{reservation.payMethod}</p>
                        </div>

                        <div className="space-y-3">
                            {reservation.status !== 'CANCELED' && (
                                <Button variant="primary" className="w-full py-4 text-base shadow-lg shadow-[#4a7c59]/20">
                                    모바일 티켓 받기
                                </Button>
                            )}
                            <button 
                                className="w-full py-4 text-slate-400 text-sm font-bold hover:text-rose-500 transition-colors"
                                onClick={() => alert("고객센터로 문의해주세요.")}
                            >
                                {reservation.status === 'CANCELED' ? '환불 내역 확인' : '예약 취소 요청'}
                            </button>
                        </div>
                        
                        <p className="mt-6 text-[11px] text-slate-400 text-center leading-relaxed font-medium">
                            경기에 늦지 않게 도착해 주세요! <br />
                            환불은 경기 시작 24시간 전까지만 가능합니다.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default MyReservationDetailPage;
