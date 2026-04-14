import { Outlet } from "react-router-dom";
import MyPageSideBar from "../../../layouts/sideBar/MyPageSideBar";


const MyIndexPage = () => {
    return (
        <MyPageSideBar>
            <Outlet></Outlet>
        </MyPageSideBar>
    )
};

export default MyIndexPage;