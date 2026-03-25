import { Suspense, lazy } from "react";

// User Pages

// User Layout (to be implemented)

const LoadingFallback = () => <div>Loading...</div>;

const userRouter = [
    {
        path: "my",
        element: <Suspense fallback={<LoadingFallback />}><My></My></Suspense>,
    },
];

export default userRouter;