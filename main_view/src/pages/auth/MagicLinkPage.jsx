import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { loginActions, loginSelectors } from '../../store';

/**
 * MagicLinkPage - 이메일 인증 링크 클릭 후 랜딩 페이지
 * URL: /auth/magic-link?token=xxx
 * Flow: 토큰 검증 → 인증 성공 시 대시보드로 리다이렉션
 */
const MagicLinkPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('loading'); // loading, success, error
    const [errorMessage, setErrorMessage] = useState('');

    const isAuthenticated = loginSelectors.useIsAuthenticated();

    useEffect(() => {
        const verifyToken = async () => {
            const token = searchParams.get('token');

            if (!token) {
                setStatus('error');
                setErrorMessage('토큰이 없습니다. 다시 로그인해주세요.');
                return;
            }

            try {
                const res = await loginActions.verifyMagicLink(token);
                console.log(res);

                setStatus('success');

                // 인증 성공 후 대시보드로 리다이렉션
                setTimeout(() => {
                    navigate('/admin', { replace: true });
                }, 1500);
            } catch (error) {
                setStatus('error');
                setErrorMessage(error?.message || '인증에 실패했습니다. 다시 시도해주세요.');
            }
        };

        // 이미 인증된 경우 바로 대시보드로
        if (isAuthenticated) {
            navigate('/admin', { replace: true });
            return;
        }

        verifyToken();
    }, [searchParams, isAuthenticated, navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-2xl p-8 text-center">
                {status === 'loading' && (
                    <>
                        <div className="mb-6 flex justify-center">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">이메일 인증 중</h2>
                        <p className="text-gray-400">잠시만 기다려주세요...</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="mb-6 flex justify-center">
                            <svg className="w-20 h-20 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">인증 완료!</h2>
                        <p className="text-gray-400">대시보드로 이동합니다...</p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="mb-6 flex justify-center">
                            <svg className="w-20 h-20 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">인증 실패</h2>
                        <p className="text-gray-400 mb-6">{errorMessage}</p>
                        <button
                            onClick={() => navigate('/admin/login')}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                        >
                            로그인 페이지로 이동
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default MagicLinkPage;
