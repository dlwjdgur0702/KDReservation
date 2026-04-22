import { useEffect } from "react"
import { loginActions, loginSelectors, useLoginStore } from "../../store"


const AuthInitializer = () => {
    const { setError, setInitialized } = useLoginStore.getState()
    const isAuthenticated = loginSelectors.useIsAuthenticated()
    const isLogingOut = loginSelectors.useIsLogingOut()

    useEffect(() => {
        if (!isLogingOut && !isAuthenticated) {
            loginActions.requestUserInfoByToken().then(() => {
                setInitialized(true)
            })
        }
    }, [isAuthenticated, isLogingOut])
    
    return null
}

export default AuthInitializer;