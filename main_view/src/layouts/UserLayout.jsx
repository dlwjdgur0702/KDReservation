import Header from "../components/users/common/Header"
import Footer from "../components/users/common/Footer"
import { Outlet } from "react-router-dom";

const UserLayout = () => {

    return (

        <div className="min-h-screen flex flex-col bg-[#faf6f0]">
            <Header />

            {/* 실제 페이지 내용이 들어가는 부분 */}
            <main className="flex-grow w-full">
                {/* 현재 주소(URL)에 맞는 자식 컴포넌트(Main, Login 등)가 이 자리*/}
                <Outlet />
            </main>

            <Footer />
        </div>


    )
}
export default UserLayout;