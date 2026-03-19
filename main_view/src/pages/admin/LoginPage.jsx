// src/pages/admin/LoginPage.jsx
import { Navigate } from 'react-router-dom';
import { LoginForm } from '@/components';
import { useAuthStore } from '@/store';

const LoginPage = () => {
  const { isAuthenticated } = useAuthStore();

  // 이미 로그인된 사용자는 메인 페이지로 리다이렉트
  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
      <LoginForm />
    </div>
  );
};

export default LoginPage;
