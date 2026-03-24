import { useNavigate } from "react-router-dom"
import React from "react";
import logo from "../../../assets/Gemini_Generated_logo22.png"

const LogoBrand = () => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate("/")}
        role="button"
        aria-label="홈으로 이동">
            {/*버튼 클릭 시 손가락 커서 모양으로 바꿔줌*/}
            <div className="flex flex-col items-start">
            <h1 className="text-3xl font-extrabold text-green-800 transition-colors 
            group-hover:text-green-700">HIT3</h1>

            <p className="text-sm font-semibold text-green-800 tracking-tight whitespace-nowrap">
            와 함께해주세요!  
            </p>
            </div>
            {logo && (<img src={logo} alt="logo" className="w-20 h-20 object-contain" />)}
        </div>
    )
}
export default LogoBrand;