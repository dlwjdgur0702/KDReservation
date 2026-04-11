import { Outlet } from "react-router-dom";
import MyPageSideBar from "../../layouts/sideBar/MyPageSideBar";

const UserMyPage = () => {

    return (
            <MyPageSideBar>
                <div className="font-sans">
                    나의 예매내역을 확인할 수 있는 MyPage입니다!
                    <Outlet />
                </div>
            </MyPageSideBar>
    )
};
export default UserMyPage;