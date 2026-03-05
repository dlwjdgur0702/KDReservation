import { Outlet } from "react-router-dom"
import AdminLayout from "../../layouts/AdminLayout"

const IndexPage = () => {
    return (
        <AdminLayout>
            <Outlet></Outlet>
        </AdminLayout>
    )
}

export default IndexPage