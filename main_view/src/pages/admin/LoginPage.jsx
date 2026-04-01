import { useEffect, useState } from "react";
import { LoginForm, CheckEmail } from "../../components/auth";
import { loginSelectors, loginActions } from "../../store";

/**
 * LoginPage - Admin authentication with 2FA
 * Flow: Email → Method Selection → Verification (Email/Phone) → Dashboard
 *
 * Design: Cyber-Industrial Authority
 * - Dark, professional aesthetic with subtle grid pattern
 * - Glassmorphism card with animated gradient border
 * - Staggered entrance animations
 * - Micro-interactions on focus/hover
 */
const LoginPage = () => {
    const sendedEmail = loginSelectors.useSendedEmail();
    const isAuthenticated = loginSelectors.useIsAuthenticated();
    const [email, setEmail] = useState();

    useEffect(() => {
        if (isAuthenticated) {
            window.location.href = "/admin";
        }
    }, [isAuthenticated]);

    const onSubmit = async (data) => {
        try {
            if (await loginActions.adminLogin(data)) {
                setEmail(data.email);
                const res = await loginActions.sendMagicLink(data.email);

                console.log(res);
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="admin-login-container">
            {/* Animated background elements */}
            <div className="admin-login-bg-grid" />
            <div className="admin-login-bg-glow admin-login-glow-1" />
            <div className="admin-login-bg-glow admin-login-glow-2" />
            <div className="admin-login-bg-glow admin-login-glow-3" />

            {/* Main content */}
            <div className="admin-login-content">
                {/* Brand watermark */}
                <div className="admin-login-watermark">
                    <span className="admin-login-watermark-text">
                        KD RESERVATION
                    </span>
                </div>

                {/* Login card */}
                <div className="admin-login-card">
                    {sendedEmail ? (
                        <CheckEmail email={email || ""} />
                    ) : (
                        <LoginForm onSubmit={onSubmit} />
                    )}
                </div>

                {/* Footer */}
                <div className="admin-login-footer">
                    <p className="admin-login-footer-text">
                        © 2026 KD Reservation. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
