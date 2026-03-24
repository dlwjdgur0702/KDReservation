import { useState } from "react";
import React from "react";
import FormContainer from "../../components/users/login/FormContainer";
import LogoBrand from "../../components/users/login/UserLogoBrand";
import logo from "../../assets/Gemini_Generated_logo22.png";
import InputFieldBox from "../../components/users/login/InputFieldBox";
import UserButton from "../../components/users/login/UserButton";
import Icons from "../../components/team/Icons";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({ name: "", email: "", password: "", password2: "" });

    const [errors, setErrors] = useState({ name: "", email: "", password: "", password2: "" })

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    const isFormValid =
        formData.name &&
        formData.email &&
        formData.password &&
        formData.password2 &&
        !errors.name &&
        !errors.email &&
        !errors.password &&
        !errors.password2;

    const handleRegister = () => {
        console.log(formData)
    }

    return (

        <div className="min-h-screen bg-slate-50 flex flex-col justify-center">
            <FormContainer>
                {/* Logo */}
                <LogoBrand logo={logo}></LogoBrand>
                <h2 className="text-2xl font-bold text-gray-800">회원가입</h2>

                {/* 이름 입력칸 */}
                <InputFieldBox
                    label="이름"
                    id="user-name"
                    name="name"
                    placeholder="성함을 입력해 주세요."
                    value={formData.name}
                    onChange={handleChange}
                    icon={<Icons.users />}>
                </InputFieldBox>

                {/* 이메일 입력칸 */}
                <InputFieldBox
                    label="Email"
                    id="user-email"
                    type="email"
                    name="email"
                    placeholder="Email 형식으로 입력하세요. (수정 불가능)"
                    value={formData.email}
                    onChange={handleChange}
                    icon={<Icons.atSymbol />}>
                </InputFieldBox>

                {/* 비밀번호 입력칸 */}
                <InputFieldBox
                    label="비밀번호"
                    id="user-password"
                    type="password"
                    name="password"
                    placeholder="비밀번호를 입력하세요."
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    icon={<Icons.check />} // 에러 메시지가 있다면 전달
                />

                {/* 비밀번호 확인 입력칸 */}
                <InputFieldBox
                    label="비밀번호 확인"
                    id="user-password2"
                    type="password"
                    name="password2"
                    placeholder="비밀번호를 다시 입력하세요."
                    value={formData.password2}
                    onChange={handleChange}
                    error={errors.password2}
                    icon={<Icons.check />} // 에러 메시지가 있다면 전달
                />

                <div className="mt-8">
                    <UserButton
                        type="submit"
                        disabled={!isFormValid}
                        onClick={handleRegister}
                    >
                        {isFormValid ? "회원가입" : "양식을 확인해주세요."}
                    </UserButton>
                </div>

                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-500">
                        이미 계정을 갖고 계신가요???{" "}
                    <button 
                    type="button"
                    onClick={() => {navigate("/login")}}
                        className="items-center text-stone-600 font-bold hover:underline transition-colors">
                        Login
                    </button>
                    </p>
                </div>
            </FormContainer>
        </div>
    );
};
export default RegisterPage;