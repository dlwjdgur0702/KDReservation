import { Outlet } from "react-router-dom"
import AdminLayout from "../../layouts/AdminLayout"

const IndexPage = () => {
    return (
        <AdminLayout>
            {/* 배경 데코레이션 - 스트라이프 패턴 */}
            <div className="fixed inset-0 opacity-5 pointer-events-none overflow-hidden">
                <div className="absolute inset-0" style={{
                    backgroundImage: `repeating-linear-gradient(
                        45deg,
                        transparent,
                        transparent 10px,
                        rgba(132, 177, 121, 0.1) 10px,
                        rgba(132, 177, 121, 0.1) 20px
                    )`
                }} />
            </div>
            <Outlet></Outlet>
        </AdminLayout>
    )
}

export default IndexPage;