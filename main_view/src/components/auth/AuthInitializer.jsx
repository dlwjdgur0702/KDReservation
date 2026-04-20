import { loginActions, loginSelectors, useLoginStore } from "../../store"


const AuthInitializer = () => {
    const { setError } = useLoginStore.getState()
    const isAuthenticated = loginSelectors.useIsAuthenticated()

    if (!isAuthenticated) {
        loginActions.requestUserInfoByToken()
    }
    
    return null
}

export default AuthInitializer;