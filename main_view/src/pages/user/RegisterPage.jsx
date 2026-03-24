import { useState } from "react";

const RegisterPage = () => {

    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="w-full max-w-md bg-surface-container-lowest p-8 md:p-10 rounded-xl 
        shadow-[0_4px_20px_rgba(46,50,48,0.06)] z-10 border border-outline-variant/30">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-container/20 rounded-full mb-4">
                    <span className="material-symbols-outlined text-primary text-3xl">stadium</span>
                </div>

                <h1 className="text-3xl font-bold text-on-surface mb-2 font-headline">HIT3과 함께해주세요.</h1>
                <p className="text-on-surface-variant font-body leading-relaxed"></p>

            </div>
        </div>
    )
}
export default RegisterPage();