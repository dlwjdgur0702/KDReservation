import { useNavigate, useParams } from "react-router-dom";
import { useUserStore } from "../../../store/user";
import { useEffect } from "react";
import { userActions } from "../../../store/user/actions";
import AdminContentHeader from "../../../components/common/header/AdminContentHeader";
import Button from "../../../components/common/button/Button";

export default function UserDetailPage() {

    const { id } = useParams();
    const navigate = useNavigate();
    const { userDetail, loading, error } = useUserStore();

    useEffect(() => {
        if (id) {
            userActions.fetchUserDetail(id);
        }

        return () => {
            userActions.clearUserDetail();
        }
    }, [id]);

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

            <AdminContentHeader
                title={"회원"} // "홍길동 회원 관리"라고 표시됨
                buttonName="목록으로" // 우측 상단 버튼 텍스트
                onClick={() => navigate('/admin/users')} // 클릭 시 목록 이동
                // 상세 페이지에서는 검색/필터가 필요 없으므로 아래 값들은 넘기지 않거나 null 처리

                dropdownComponent={
                    <Button
                        variant="secondary"
                        className="py-2.5 px-5 text-sm flex items-center gap-2 border border-white/10"
                        onClick={() => alert(`[준비 중] ${userDetail.email}님께 안내 메일 보내시겠습니까?`)}
                    >
                        <span>📧</span> 이메일 전송
                    </Button>
                }
                onSearchChange={null}
            />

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
                            <p className="text-xl text-slate-200">{userDetail.phone}</p>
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

            


            {/* 결제 내역 및 버튼 영역 생략 (이전과 동일) */}
        </div>

        // <div className="p-8 max-w-4xl mx-auto">
        //     <div className="flex justify-between items-center mb-6">
        //         <h2 className="text-2xl font-bold text-gray-300">회원 상세 정보</h2>
        //         <Button
        //             onClick={() => alert(`[준비 중이야] ${userDetail.email}님께 이메일 보내기`)}
        //             variant="ghost"
        //             className="text-sm px-4 py-2"
        //         >
        //             ⚾ 이메일 보내기
        //         </Button>
        //     </div>

        //     <div className="bg-white shadow-md rounded-xl p-8 border border-gray-100">
        //         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        //             <div className="space-y-6">
        //                 <div>
        //                     <p className="text-sm text-gray-500 font-medium mb-1">회원번호</p>
        //                     <p className="text-lg text-gray-900 font-semibold">{userDetail.id}</p>
        //                 </div>
        //                 <div>
        //                     <p className="text-sm text-gray-500 font-medium mb-1">이름</p>
        //                     <p className="text-lg text-gray-900">{userDetail.name}</p>
        //                 </div>
        //                 <div>
        //                     <p className="text-sm text-gray-500 font-medium mb-1">계정 상태</p>
        //                     <p className="mt-1">
        //                         {/* ✨ 수정 3: currentStatus 존재 여부 체크 */}
        //                         <span className={`${currentStatus?.color} font-bold bg-gray-50 border border-gray-100 px-3 py-1 rounded-full shadow-sm inline-block`}>
        //                             {currentStatus?.text}
        //                         </span>
        //                     </p>
        //                 </div>
        //             </div>

        //             <div className="space-y-6">
        //                 <div>
        //                     <p className="text-sm text-gray-500 font-medium mb-1">이메일</p>
        //                     <p className="text-lg text-gray-900">{userDetail.email}</p>
        //                 </div>
        //                 <div>
        //                     <p className="text-sm text-gray-500 font-medium mb-1">연락처</p>
        //                     <p className="text-lg text-gray-900">{userDetail.phone}</p>
        //                 </div>
        //                 <div>
        //                     <p className="text-sm text-gray-500 font-medium mb-1">가입일 / 경로</p>
        //                     <p className="text-lg text-gray-900">
        //                         {new Date(userDetail.createdAt).toLocaleDateString()}
        //                         <span className="text-sm text-gray-400 ml-2">({userDetail.provider})</span>
        //                     </p>
        //                 </div>
        //             </div>
        //         </div>
        //     </div>


        //     <div className="bg-white shadow-md rounded-xl p-8 border border-gray-100">
        //         <div className="flex justify-between items-center mb-6">
        //             <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
        //                 💳 최근 결제 내역 <span className="text-sm font-normal text-gray-800">(최근 3건)</span>
        //             </h3>
        //         </div>

        //         <div className="mt-8 flex gap-4">
        //             <Button
        //                 variant="primary"
        //                 className="flex-1"
        //                 onClick={() => navigate('/admin/users')}
        //             >
        //                 목록으로 돌아가기
        //             </Button>

        //         </div>
        //     </div>
        // </div>
    );
}