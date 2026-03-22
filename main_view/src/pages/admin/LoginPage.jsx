import { LoginForm } from '../../components/auth';

/**
 * LoginPage - Admin authentication with 2FA
 * Flow: Email → Method Selection → Verification (Email/Phone) → Dashboard
 */
const LoginPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                <LoginForm></LoginForm>
            </div>
        </div>
    );
};

export default LoginPage;
