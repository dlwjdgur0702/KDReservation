import { useEffect } from "react"
import { loginActions, loginSelectors, useLoginStore } from "../../store"


const AuthInitializer = () => {
    const { setError, setInitialized } = useLoginStore.getState()
    const isAuthenticated = loginSelectors.useIsAuthenticated()
    const isLogingOut = loginSelectors.useIsLogingOut()

    useEffect(() => {
        if (!isLogingOut && !isAuthenticated) {
            loginActions.requestUserInfoByToken()
                .then(() => {
                    setInitialized(true)
                })
                .catch(() => {
                    // 실패해도 초기화 완료로 표시 (앱이 멈추지 않도록)
                    setInitialized(true)
                })
        } else if (isAuthenticated) {
            // 이미 인증된 상태면 초기화 완료
            setInitialized(true)
        }
    }, [isAuthenticated, isLogingOut])
    
    return null
}

export default AuthInitializer;