import { Outlet } from "react-router-dom"

const IndexPage = () => {
    return (
        <div className="relative w-full h-full">
            {/* 팀원이 넣은 배경 데코레이션 */}
            < div className="fixed inset-0 opacity-5 pointer-events-none overflow-hidden" >
                <div className="absolute inset-0" style={{
                    backgroundImage: `repeating-linear-gradient(
                        45deg,
                        transparent,
                        transparent 10px,
                        rgba(132, 177, 121, 0.1) 10px,
                        rgba(132, 177, 121, 0.1) 20px
                    )`
                }} />
            </div >

            {/* 👈 여기가 핵심! ListPage나 DetailPage가 여기에 나타납니다. */}
            < div className="relative z-10">
                <Outlet />
            </div >
        </div >
    )
}

export default IndexPage;