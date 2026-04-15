import { useEffect, useState } from "react";
import React from "react";
import FormContainer from "../../components/users/login/FormContainer";
import LogoBrand from "../../components/users/login/UserLogoBrand";
import logo from "../../assets/Headerlogo333.png";
import InputFieldBox from "../../components/users/login/InputFieldBox";
import UserButton from "../../components/users/login/UserButton";
import { Icons } from "@/components";
import { useNavigate } from "react-router-dom";
import { register } from "../../apis/auth";
import api from "../../apis/axios"; // API 호출용

const RegisterPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: "", email: "", phone: "", password: "", password2: "" });
    const [errors, setErrors] = useState({ name: "", email: "", phone: "", password: "", password2: "" });
    const [isVerified, setIsVerified] = useState(false);
    const [verificationId, setVerificationId] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleVerify = async () => {

        console.log(import.meta.env.VITE_PORTONE_STORE_ID);

        const storeId = import.meta.env.VITE_PORTONE_STORE_ID;
        const channelKey = import.meta.env.VITE_PORTONE_CHANNEL_KEY;

        if (!storeId || !channelKey) {
            alert("인증 설정(Store ID/Channel Key)이 누락되었습니다. .env를 확인하세요.");
            return;
        }

        try {
            // V2 호출 방식
            const response = await window.PortOne.requestIdentityVerification({
                storeId: storeId,
                channelKey: channelKey,
                identityVerificationId: `verification-${Date.now()}`,
            });
            
            // V2 응답 객체에는 code가 있으면 실패입니다.
            if (response.code != null) {
                alert(`인증 실패: ${response.message}`);
                return;
            }

            // [중요] V2는 response.imp_uid가 아니라 response.identityVerificationId를 사용합니다.
            const vId = response.identityVerificationId;

            try {
                // baseURL에 이미 /api가 포함되어 있다면 경로에서 /api를 빼야 합니다.
                // 아까 에러에서 /api/api가 나왔으므로 여기서는 '/auth/verify/...'로 호출합니다.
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
                console.error("서버 검증 에러:", err);
                alert("인증 정보 서버 검증에 실패했습니다.");
            }
        } catch (e) {
            console.error("인증 창 호출 에러:", e);
            alert("본인인증 창을 띄우는 중 오류가 발생했습니다.");
        }
    };

    const isFormValid = formData.name && formData.email && formData.phone && formData.password && formData.password2 && isVerified;

    const handleRegister = async () => {
        try {
            await register({ ...formData, impUid });
            alert("회원가입 성공!");
            navigate("/login");
        } catch (error) {
            alert(error.response?.data?.message || "회원가입 실패");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center">
            <FormContainer>
                <LogoBrand logo={logo} />
                <h2 className="text-2xl font-bold text-gray-800 mb-6">회원가입</h2>

                <InputFieldBox label="이름" name="name" value={formData.name} onChange={handleChange} readOnly={isVerified} icon={<Icons.users />} />

                <div className="flex items-end gap-2">
                    <div className="flex-1">
                        <InputFieldBox label="Phone" name="phone" value={formData.phone} onChange={handleChange} readOnly={isVerified} icon={<Icons.phone />} />
                    </div>
                    <button type="button" onClick={handleVerify} className={`mb-2 px-4 py-2.5 rounded-lg text-sm font-bold ${isVerified ? 'bg-green-500 text-white' : 'bg-primary text-white'}`}>
                        {isVerified ? "인증완료" : "본인인증"}
                    </button>
                </div>

                <InputFieldBox label="Email" type="email" name="email" value={formData.email} onChange={handleChange} icon={<Icons.atSymbol />} />

                <InputFieldBox label="비밀번호" type="password" name="password" value={formData.password} onChange={handleChange} icon={<Icons.check />} />
                <InputFieldBox label="비밀번호 확인" type="password" name="password2" value={formData.password2} onChange={handleChange} icon={<Icons.check />} />

                <div className="mt-8">
                    <UserButton type="button" disabled={!isFormValid} onClick={handleRegister}>
                        {isFormValid ? "회원가입" : "본인인증 후 가입 가능합니다."}
                    </UserButton>
                </div>
            </FormContainer>
        </div>
    );
};
export default RegisterPage;