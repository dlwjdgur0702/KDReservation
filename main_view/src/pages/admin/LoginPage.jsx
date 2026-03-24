import { useState } from 'react';
import { LoginForm, CheckEmail } from '../../components/auth';
import { loginSelectors, loginActions } from '../../store';

/**
 * LoginPage - Admin authentication with 2FA
 * Flow: Email → Method Selection → Verification (Email/Phone) → Dashboard
 */
const LoginPage = () => {
    const sendedEmail = loginSelectors.useSendedEmail();
    const isAuthenticated = loginSelectors.useIsAuthenticated();
    const [email, setEmail] = useState()

    if (isAuthenticated) {
        window.location.href = '/admin';
    }


    const onSubmit = async (data) => {
        try {
            if (await loginActions.adminLogin(data)) {
                setEmail(data.email)
                const res = await loginActions.sendMagicLink(data.email)

                console.log(res);
            }
        } catch (err) {
            console.log(err);
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                {sendedEmail ? (
                    <CheckEmail email={email || ''} />
                ) : (
                    <LoginForm onSubmit={onSubmit}></LoginForm>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
