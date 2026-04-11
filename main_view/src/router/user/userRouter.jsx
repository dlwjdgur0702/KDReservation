import { Suspense, lazy } from "react";
import UserIndexPage from "../../pages/user/UserIndexPage";
import UserLayout from "../../layouts/UserLayout";
import myRouter from "./children/myRouter";
import { element } from "prop-types";

// User Pages

// User Layout (to be implemented)

const LoadingFallback = () => <div>Loading...</div>;
const SelectSeat = lazy(() => import("../../pages/user/schedule/SelectSeatPage"))

const userRouter = [
    {
        path: "/",
        element: <UserLayout />, //1차 통로
        children : [
            {
                path:"my",
                element:<UserIndexPage />,
                children:myRouter()

            }
        ]
    },
    //TODO : children 생성해서 여기에 detailPage 넣기(myRouter ->  myPageRouter)
    {
        path: "/seat-selection/:scheduleId",
        element: <Suspense fallback={<LoadingFallback />}><SelectSeat></SelectSeat></Suspense>,
    },
 
];

export default userRouter;