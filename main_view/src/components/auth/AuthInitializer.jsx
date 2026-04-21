import { useEffect } from "react"
import { loginActions, loginSelectors, useLoginStore } from "../../store"


const AuthInitializer = () => {
    const { setError, setInitialized } = useLoginStore.getState()
    const isAuthenticated = loginSelectors.useIsAuthenticated()

    useEffect(() => {
        if (!isAuthenticated) {
            loginActions.requestUserInfoByToken().then(() => {
                setInitialized(true)
            })
        }
    }, [isAuthenticated])
    
    return null
}

export default AuthInitializer;