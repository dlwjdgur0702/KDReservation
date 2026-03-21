import { lazy, Suspense } from "react";


const LoadingFallback = () => <div>Loading...</div>;
const Login = lazy( ()=> import("../../pages/admin/LoginPage"))


const userPublicRouter = [
        {
            path:"login",
            element:<Suspense fallback={LoadingFallback}><Login></Login></Suspense>
        }
    ]


export default userPublicRouter