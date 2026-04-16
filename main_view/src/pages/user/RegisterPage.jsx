import { useEffect, useState } from "react";
import React from "react";
import FormContainer from "../../components/users/login/FormContainer";
import LogoBrand from "../../components/users/login/UserLogoBrand";
import logo from "../../assets/Headerlogo333.png";
import InputFieldBox from "../../components/users/login/InputFieldBox";
import UserButton from "../../components/users/login/UserButton";
import { Icons, Modal } from "@/components";
import { useNavigate } from "react-router-dom";
import { register } from "../../apis/auth";
import api from "../../apis/axios";

const RegisterPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: "", email: "", phone: "", password: "", password2: "" });
    const [isVerified, setIsVerified] = useState(false);
    const [verificationId, setVerificationId] = useState("");
    const [isDuplicate, setIsDuplicate] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleVerify = async () => {
        const storeId = import.meta.env.VITE_PORTONE_STORE_ID;
        const channelKey = import.meta.env.VITE_PORTONE_CHANNEL_KEY;

        if (!storeId || !channelKey) {
            alert("인증 설정(Store ID/Channel Key)이 누락되었습니다.");
            return;
        }

        try {
            const response = await window.PortOne.requestIdentityVerification({
                storeId: storeId,
                channelKey: channelKey,
                identityVerificationId: `verification-${Date.now()}`,
            });
            
            if (response.code != null) {
                alert(`인증 실패: ${response.message}`);
                return;
            }

            const vId = response.identityVerificationId;

            try {
                const { data } = await api.get(`/auth/verify/${vId}`);
                
                setFormData(prev => ({
                    ...prev,
                    name: data.name,
                    phone: data.phone
                }));
                setVerificationId(vId);
                setIsVerified(true);
                alert("본인인증이 완료되었습니다.");
            } catch (err) {
                if (err.response?.data?.message?.includes("이미 가입된")) {
                    setIsDuplicate(true);
                } else {
                    console.error("서버 검증 에러:", err);
                    alert(err.response?.data?.message || "인증 정보 서버 검증에 실패했습니다.");
                }
            }
        } catch (e) {
            console.error("인증 창 호출 에러:", e);
            alert("본인인증 창을 띄우는 중 오류가 발생했습니다.");
        }
    };

    const isFormValid = formData.name && formData.email && formData.phone && formData.password && formData.password2 && (formData.password === formData.password2) && isVerified;

    const handleRegister = async () => {
        try {
            // 휴대폰 번호에서 숫자가 아닌 문자 제거 (데이터베이스에는 숫자만 저장)
            const cleanedPhone = formData.phone.replace(/[^0-9]/g, "");

            // 백엔드 DTO 규격(impUid)에 맞춰 데이터 전송
            await register({ 
                ...formData, 
                phone: cleanedPhone,
                impUid: verificationId 
            });
            
            alert("회원가입 성공!");
            navigate("/login");
        } catch (error) {
            console.error("회원가입 상세 에러:", error.response?.data);
            alert(error.response?.data?.message || "회원가입 실패");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4">
            <FormContainer>
                <LogoBrand logo={logo} />
                
                {!isVerified ? (
                    /* Step 1: 본인인증 전 화면 */
                    <div className="text-center mt-8">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">본인인증</h2>
                        <p className="text-gray-500 mb-10 text-sm">
                            안전한 서비스 이용을 위해<br/>먼저 본인인증을 진행해주세요.
                        </p>

                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-8 flex items-center gap-4 text-left">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-green-600 font-bold">!</span>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">
                                입력하신 정보는 본인 확인 용도로만 사용되며,<br/>
                                인증 완료 후 가입 정보를 입력하실 수 있습니다.
                            </p>
                        </div>

                        <button 
                            type="button" 
                            onClick={handleVerify}
                            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg hover:shadow-green-100 active:scale-[0.98]"
                        >
                            본인인증 시작하기
                        </button>
                        
                        <button 
                            onClick={() => navigate("/signup")}
                            className="mt-6 text-sm text-gray-400 font-medium hover:text-gray-600 underline underline-offset-4"
                        >
                            다른 가입 방식 선택
                        </button>
                    </div>
                ) : (
                    /* Step 2: 본인인증 후 정보 입력 화면 */
                    <div className="mt-8 animate-in fade-in duration-500">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">정보 입력</h2>
                            <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold">인증 완료</span>
                        </div>

                        <div className="space-y-4">
                            <InputFieldBox 
                                label="이름" 
                                name="name" 
                                value={formData.name} 
                                readOnly 
                                className="bg-slate-50"
                            />

                            <InputFieldBox 
                                label="Phone" 
                                name="phone" 
                                value={formData.phone} 
                                readOnly 
                                className="bg-slate-50"
                            />

                            <InputFieldBox 
                                label="Email" 
                                type="email" 
                                name="email" 
                                placeholder="example@email.com"
                                value={formData.email} 
                                onChange={handleChange} 
                            />

                            <InputFieldBox 
                                label="비밀번호" 
                                type="password" 
                                name="password" 
                                placeholder="8자 이상 입력"
                                value={formData.password} 
                                onChange={handleChange} 
                            />
                            
                            <InputFieldBox 
                                label="비밀번호 확인" 
                                type="password" 
                                name="password2" 
                                placeholder="비밀번호 재입력"
                                value={formData.password2} 
                                onChange={handleChange} 
                            />

                            {formData.password && formData.password2 && formData.password !== formData.password2 && (
                                <p className="text-xs text-red-500 font-medium ml-1">비밀번호가 일치하지 않습니다.</p>
                            )}

                            <div className="mt-10">
                                <UserButton 
                                    type="button" 
                                    disabled={!isFormValid} 
                                    onClick={handleRegister}
                                >
                                    회원가입 완료
                                </UserButton>
                            </div>
                        </div>
                    </div>
                )}
            </FormContainer>

            {/* 중복 가입 안내 모달 */}
            <Modal
                isOpen={isDuplicate}
                onClose={() => setIsDuplicate(false)}
                title="이미 가입된 계정이 있습니다"
                description="입력하신 정보로 등록된 회원이 이미 존재합니다."
            >
                <div className="flex flex-col items-center py-4">
                    <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
                        <Icons.users className="w-8 h-8 text-amber-600" />
                    </div>
                    <p className="text-center text-gray-600 text-sm leading-relaxed mb-8">
                        해당 이름과 전화번호로 이미 가입된 계정이 있습니다.<br/>
                        비밀번호 찾기를 이용하시거나 기존 계정으로 로그인해주세요.
                    </p>
                    <div className="flex gap-3 w-full">
                        <button 
                            onClick={() => setIsDuplicate(false)}
                            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-colors"
                        >
                            닫기
                        </button>
                        <button 
                            onClick={() => navigate("/login")}
                            className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-100"
                        >
                            로그인하러 가기
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default RegisterPage;
