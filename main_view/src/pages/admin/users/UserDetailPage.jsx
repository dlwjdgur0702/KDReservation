import { useNavigate, useParams } from "react-router-dom";
import { useUserStore } from "../../../store/user";
import { useEffect, useState } from "react";
import { userActions } from "../../../store/user/actions";
import Button from "../../../components/common/button/Button";
import Modal from "../../../components/common/Modal";
import { Mail } from "lucide-react";
import BackButton from "../../../components/common/button/BackButton";
import DetailHeader from "../../../components/admins/team/detail/DetailHeader"

export default function UserDetailPage() {

    const { id } = useParams();
    const navigate = useNavigate();
    const { userDetail, loading, error } = useUserStore();

    //테스트 메일 모달창
    const [isTestModalOpen, setIsTestModalOpen] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [testEmailContent, setTestEmailContent] = useState({ subject: "", content: "" });


    useEffect(() => {
        if (id)
            userActions.fetchUserDetail(id);
        return () =>
            userActions.clearUserDetail();

    }, [id]);

    const openTestModal = () => {
        setTestEmailContent({
            subject: `[KDReservation] ${userDetail.name}님, 시스템 테스트 메일입니다.`,
            content: '본 메일은 KDReservation 시스템 테스트를 위해 발송되었습니다. 양해 좀...'
        });
        setIsTestModalOpen(true);
    };

    const handleSendTestEmail = async () => {
        setIsSending(true);

        const result = await userActions.sendGeneralEmail({
            to: userDetail.email,
            subject: testEmailContent.subject,
            content: testEmailContent.content
        });

        setIsSending(false);

        if (result.success) {
            alert("테스트 메일이 성공적으로 발송됐다!🚀 퀘스트 완료!")
            setIsTestModalOpen(false);
        } else {
            alert(`발송 실패 : ${result.error}`);
        }
    }

    const statusMap = {
        'ACTIVE': { text: "활동", color: 'text-green-500' },
        'DORMANT': { text: "휴면", color: 'text-yellow-500' },
        'WITHDRAWN': { text: "탈퇴", color: 'text-red-500' }
    };

    // 데이터가 있을 때만 매핑을 시도합니다.
    const currentStatus = userDetail ? (statusMap[userDetail.status] || { text: '알 수 없음', color: 'text-gray-500' }) : null;

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64 text-gray-500 font-medium">
                데이터를 불러오는 중입니다...
            </div>
        );
    }

    if (error) return <div className="p-8 text-red-500">{error}</div>;

    // 데이터가 없으면 아무것도 렌더링하지 않음
    if (!userDetail) return null;

    return (
        <div className="p-8 max-w-5xl mx-auto min-h-screen text-white">
             <div className="mb-8">
                <BackButton onClick={() => navigate("/admin/users")} />
                <DetailHeader
                    title={userDetail.name}
                    initial={userDetail.name}
                    actions={[
                        {label: "이메일 전송", icon : Mail, onClick: openTestModal},
                        ]}
                />
            </div>

            {/* 정보 카드 영역 (기존 디자인 유지) */}
            <div className="bg-dark-surface/50 backdrop-blur-md shadow-xl rounded-2xl p-8 border border-dark-border/50 mb-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* 왼쪽 단 */}
                    <div className="space-y-8">
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">회원번호</p>
                            <p className="text-2xl text-white font-black"># {userDetail.id}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">이름</p>
                            <p className="text-2xl text-white font-bold">{userDetail.name}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">계정 상태</p>
                            <div className="flex">
                                <span className={`${currentStatus.color} bg-dark-surface border border-white/5 px-4 py-1.5 rounded-full text-sm font-bold shadow-inner`}>
                                    ● {currentStatus.text}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 오른쪽 단 */}
                    <div className="space-y-8">
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">이메일 주소</p>
                            <p className="text-xl text-slate-200">{userDetail.email}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">연락처</p>
                            <p className="text-xl text-slate-200">{userDetail.phone || "-"}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">가입 정보</p>
                            <p className="text-slate-200 font-medium">
                                {new Date(userDetail.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                                <span className="ml-3 text-xs bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20">
                                    {userDetail.provider}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={isTestModalOpen}
                onClose={() => !isSending && setIsTestModalOpen(false)} // 전송 중에는 안 닫히게 방어
                title="테스트 메일 발송 확인"
                description="해당 유저에게 아래 내용으로 실제 이메일이 발송됩니다. 진행하시겠습니까?"
                icon={Mail} // 
                size="md"
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={() => setIsTestModalOpen(false)}
                            disabled={isSending}
                        >
                            취소
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleSendTestEmail}
                            disabled={isSending}
                            className="min-w-[100px]"
                        >
                            {isSending ? "발송 중..." : "확인 및 발송"}
                        </Button>
                    </>
                }
            >
                {/* 모달 본문 (children) */}
                <div className="space-y-4">
                    <div className="bg-black/30 p-4 rounded-lg border border-white/5">
                        <p className="text-sm text-slate-400 mb-1">수신자:</p>
                        <p className="text-base font-medium text-white">{userDetail.email}</p>
                    </div>

                    <div className="bg-black/30 p-4 rounded-lg border border-white/5 space-y-2">
                        <div>
                            <p className="text-sm text-slate-400 mb-1">발송 제목:</p>
                            <p className="text-sm text-slate-200 line-clamp-2">{testEmailContent.subject}</p>
                        </div>
                        <div className="pt-2 border-t border-white/10">
                            <p className="text-sm text-slate-400 mb-1">발송 내용:</p>
                            <p className="text-sm text-slate-200 whitespace-pre-wrap">{testEmailContent.content}</p>
                        </div>
                    </div>
                </div>
            </Modal>



            {/* 결제 내역 및 버튼 영역 생략 (이전과 동일) */}
        </div>
    );
}