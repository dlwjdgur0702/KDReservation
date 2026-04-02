import { loginActions, loginSelectors } from "../../store"


const AuthInitializer = () => {
    const isAuthenticated = loginSelectors.useIsAuthenticated()
    
    if (!isAuthenticated) {
        loginActions.requestUserInfoByToken()
    }
    
    return null
}

export default AuthInitializer;