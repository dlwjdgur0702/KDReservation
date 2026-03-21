import { lazy, Suspense } from "react";


const LoadingFallback = () => <div>Loading...</div>;
const Login = lazy( ()=> import("../../pages/user/LoginPage"))
const Main = lazy( () => import("../../pages/user/MainPage"))


const userPublicRouter = [
        {
            path:"login",
            element:<Suspense fallback={<LoadingFallback/>}><Login></Login></Suspense>
        },
        {
            path:"/",
            element:<Suspense fallback={<LoadingFallback/>}><Main></Main></Suspense>
        }
    ]

export default userPublicRouter