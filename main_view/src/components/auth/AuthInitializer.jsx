// src/components/auth/AuthInitializer.jsx
import { useEffect } from 'react';
import { useLoginStore } from '../../store';
import { getUserInfoFromCookie } from '../../utils/cookie';

/**
 * 앱 초기화 시 쿠키에 저장된 인증 정보를 확인하여
 * 로그인 상태를 복원하는 컴포넌트
 */
const AuthInitializer = () => {
  const { setUser, setAuthentication, setPhoneVerified, setInitialized } = useLoginStore();

  useEffect(() => {
    const userInfo = getUserInfoFromCookie();

    if (userInfo) {
      // store 상태 복원
      setUser(userInfo);
      setAuthentication(true);
      setPhoneVerified(userInfo.phoneVerified);
      console.log('[AuthInitializer] 로그인 상태 복원 완료');
    } else {
      console.log('[AuthInitializer] 저장된 인증 정보 없음');
    }

    // 초기화 완료 표시
    setInitialized(true);
  }, [setUser, setAuthentication, setPhoneVerified, setInitialized]);

  return null; // UI는 렌더링하지 않음
};

export default AuthInitializer;
