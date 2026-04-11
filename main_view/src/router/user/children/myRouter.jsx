import { element } from "prop-types";
import { lazy, Suspense } from "react";

const LoadingFallback = () => <div>Loading...</div>

const MyPage = lazy(() => import("../../../pages/user/UserMyPage"))
// const MyProfile= lazy(() => import('../../../pages/user/UserMyProfilePage'))

const myRouter = () => {
    return [
        {
            element: (
                <Suspense fallback={<LoadingFallback />}>
                    <MyPage />
                </Suspense>
            ),
            children : [
                {
                    index : true,
                    element : <Suspense fallback={<LoadingFallback />}></Suspense>
                }
            ]
        }
    ];
};

export default myRouter;