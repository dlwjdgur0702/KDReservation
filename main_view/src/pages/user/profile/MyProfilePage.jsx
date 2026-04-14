import { Button, Icons } from "@/components";
import axios from "axios";
import { useEffect, useState } from "react";

const MyProfilePage = () => {
    const [user, setUser] = useState({
        email: '',
        userName: '',
        password: '',
        phone: '',
        provider: '',
        createdAt: ''
    });

    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false); //모달창 추가
    const [sendingEmail, setSendingEmail] = useState(false); //메일 발송 로딩

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await axios.get('/api/users/me');
                setUser(response.data);
            } catch (error) {
                console.error("사용자 정보를 불러오는 데 실패했습니다.", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUserData();
    }, []);

    const handlePasswordResetRequest = async() => {
        setSendingEmail(true);
        try{
            await axios.post('/api/users/password-reset/request',{
                email: user.email
            });
            alert("비밀번호 재설정 메일이 발송되었습니다. 메일함을 확인해주세요.");
            setIsModalOpen(false);
        } catch (error) {
            console.error(error);
            alert("메일 발송 중 오류가 발생했습니다.");
        } finally {
            setSendingEmail(false);
        }
    };


    const handleSave = async () => {
        try {
            console.log("저장할 데이터 : ", user);
            await axios.put('/api/users', user);
            alert("변경 사항이 저장되었습니다.");
        } catch (error) {
            alert("저장에 실패했습니다.");
        }
    };

    if (loading) return <div className="p-20 text-center font-bold text-slate-500 text-2xl">데이터를 불러오는 중...</div>;

    return (
        <div className="min-h-full py-10 px-4:px-10 antialiased font-['Plus_Jakarta_Sans'] text-[#121c2a]">
            <main className="flex-grow py-12 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    {/* 헤더 섹션 */}
                    <header className="mb-10">
                        <h1 className="text-3xl font-black text-[#121c2a] tracking-tight mb-2">My Profile</h1>
                        <p className="text-slate-500 text-sm font-medium">계정의 개인정보를 확인하고 관리하는 공간입니다.</p>
                    </header>

                    {/* 정보 테이블 카드 (중간 크기 폰트 적용) */}
                    <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-200/60 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <tbody className="divide-y divide-slate-100">

                                {/* 이메일 행 */}
                                <tr className="hover:bg-slate-50/50 transition-colors">
                                    <th className="py-6 px-8 w-1/3 align-middle">
                                        <div className="flex items-center gap-3 text-[#3f6838]">
                                            <Icons.atSymbol className="w-5 h-5" />
                                            <span className="text-[13px] font-extrabold uppercase tracking-widest text-[#42493f]">Email Address</span>
                                        </div>
                                    </th>
                                    <td className="py-6 px-8 align-middle">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[16px] font-bold text-slate-700">{user.email}</span>
                                            <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-400 rounded uppercase tracking-tighter italic">Primary ID</span>
                                        </div>
                                    </td>
                                </tr>

                                {/* Password 행 */}
                                <tr className="hover:bg-slate-50/50 transition-colors">
                                    <th className="py-6 px-8 align-middle">
                                        <div className="flex items-center gap-3 text-[#3f6838]">
                                            <Icons.check className="w-5 h-5" />
                                            <span className="text-[13px] font-extrabold uppercase tracking-widest text-[#42493f]">Password</span>
                                        </div>
                                    </th>
                                    <td className="py-6 px-8 align-middle">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-[16px] font-bold text-slate-300 tracking-[0.3em]">••••••••</span>
                                            <button
                                                type="button"
                                                onClick={() => setIsModalOpen(true)}
                                                className="flex items-center gap-2 px-3 py-1.5 border border-[#3f6838]/20 rounded-lg text-[#3f6838] text-[11px] font-bold hover:bg-[#3f6838]/5 transition-all"
                                            >
                                                <span>변경하기</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>

                                {/* 이름 행 */}
                                <tr className="hover:bg-slate-50/50 transition-colors">
                                    <th className="py-6 px-8 align-middle">
                                        <div className="flex items-center gap-3 text-[#3f6838]">
                                            <Icons.users className="w-5 h-5" />
                                            <span className="text-[13px] font-extrabold uppercase tracking-widest text-[#42493f]">User Name</span>
                                        </div>
                                    </th>
                                    <td className="py-6 px-8 align-middle">

                                        <div className="flex items-center justify-between gap-4">
                                            <input
                                                className="bg-transparent border-none p-0 text-[16px] font-bold text-slate-700 focus:ring-0 w-full"
                                                type="text"
                                                value={user.name || ''}
                                                onChange={(e) => setUser({ ...user, userName: e.target.value })}
                                            />
                                            <span className="material-symbols-outlined text-[#3f6838] text-[20px] cursor-pointer">edit</span>
                                        </div>
                                    </td>
                                </tr>

                                {/* 전화번호 행 */}
                                <tr className="hover:bg-slate-50/50 transition-colors">
                                    <th className="py-6 px-8 align-middle">
                                        <div className="flex items-center gap-3 text-[#3f6838]">
                                            <Icons.phone className="w-5 h-5" />
                                            <span className="text-[13px] font-extrabold uppercase tracking-widest text-[#42493f]">Phone Number</span>
                                        </div>
                                    </th>
                                    <td className="py-6 px-8 align-middle">
                                        <div className="flex items-center justify-between gap-4">
                                            <input
                                                className="bg-transparent border-none p-0 text-[16px] font-bold text-slate-700 focus:ring-0 w-full"
                                                type="text"
                                                value={user.phone || ''}
                                                onChange={(e) => setUser({ ...user, userName: e.target.value })}
                                            />
                                            <span className="material-symbols-outlined text-[#3f6838] text-[20px] cursor-pointer"></span>
                                        </div>
                                    </td>
                                </tr>

                                {/* 소셜 로그인 연동 행 */}
                                <tr className="hover:bg-slate-50/50 transition-colors">
                                    <th className="py-6 px-8 align-middle">
                                        <div className="flex items-center gap-3 text-[#3f6838]">
                                            <Icons.oauth className="w-5 h-5" />
                                            <span className="text-[13px] font-extrabold uppercase tracking-widest text-[#42493f]">Social Login</span>
                                        </div>
                                    </th>
                                    <td className="py-6 px-8 align-middle">
                                        <div className="flex flex-wrap gap-4">
                                            {/* 카카오 */}
                                            <div className={`flex items-center gap-4 px-5 py-2.5 rounded-2xl border-2 transition-all ${user.provider === 'KAKAO'
                                                ? 'bg-[#FEE500] border-[#FEE500] text-[#3C1E1E]'
                                                : 'bg-white border-slate-100 text-slate-300 opacity-40'
                                                }`}>
                                                <img
                                                    src="https://developers.kakao.com/assets/img/about/logos/kakaolink/kakaolink_btn_medium.png"
                                                    alt="kakao"
                                                    className={`w-7 h-7 rounded-lg ${user.provider !== 'KAKAO' && 'grayscale'}`}
                                                />
                                                <span className="text-sm font-bold">Kakao</span>
                                                {user.provider === 'KAKAO' && <span className="material-symbols-outlined text-base">check_circle</span>}
                                            </div>

                                            {/* 구글 */}
                                            <div className={`flex items-center gap-3 px-4 py-1.5 rounded-xl border transition-all ${user.provider === 'GOOGLE'
                                                ? 'bg-white border-slate-200 shadow-sm text-slate-700'
                                                : 'bg-white border-slate-100 text-slate-300 opacity-50'
                                                }`}>
                                                <img
                                                    src="https://www.google.com/favicon.ico"
                                                    alt="google"
                                                    className={`w-4 h-4 ${user.provider !== 'GOOGLE' && 'grayscale'}`}
                                                />
                                                <span className="text-sm font-bold">Google</span>
                                                {user.provider === 'GOOGLE' && <span className="material-symbols-outlined text-[#3f6838] text-base">check_circle</span>}
                                            </div>
                                            {user.provider === 'LOCAL' && (
                                                <span className="text-lg text-slate-400 font-bold self-center italic">일반 계정으로 이용 중</span>
                                            )}
                                        </div>
                                    </td>
                                </tr>

                                {/* 가입 일자 행 */}
                                <tr className="hover:bg-slate-50/50 transition-colors">
                                    <th className="py-6 px-8 align-middle">
                                        <div className="flex items-center gap-3 text-[#3f6838]">
                                            <Icons.calendar className="w-5 h-5" />
                                            <span className="text-[13px] font-extrabold uppercase tracking-widest text-[#42493f]">Join Date</span>
                                        </div>
                                    </th>
                                    <td className="py-6 px-8 align-middle text-[16px] font-bold text-slate-500">
                                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '2026. 04. 01'}
                                    </td>
                                </tr>

                            </tbody>
                        </table>
                    </div>

                    {/* 하단 버튼 */}
                    <div className="mt-8 flex justify-end">
                        <Button variant="primary" onClick={handleSave} className="w-48 py-3 text-base">
                            변경 사항 저장
                        </Button>
                    </div>
                </div>
            </main>
            {/* 비밀번호 변경 확인 모달 */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
                    <div className="w-full max-w-sm p-8 bg-white rounded-3xl shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-300">
                        <div className="flex justify-center mb-5">
                            <div className="p-4 bg-[#3f6838]/10 rounded-full">
                                <Icons.check className="w-8 h-8 text-[#3f6838]" />
                            </div>
                        </div>
                        
                        <h3 className="text-xl font-black text-center text-[#121c2a] mb-2">
                            비밀번호 변경
                        </h3>
                        <p className="text-[14px] leading-relaxed text-center text-slate-500 font-medium mb-8">
                            등록된 이메일(<span className="text-[#3f6838] font-bold">{user.email}</span>)로 <br />
                            비밀번호 재설정 링크를 발송하시겠습니까?
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="flex-1 py-3 text-[14px] font-bold text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                취소
                            </button>
                            <Button
                                onClick={handlePasswordResetRequest}
                                variant="primary"
                                className="flex-1 !py-3 !text-[14px]"
                                disabled={sendingEmail}
                            >
                                {sendingEmail ? "발송 중..." : "링크 발송"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}                                    

        </div>
    );
};

export default MyProfilePage;