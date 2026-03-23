import { Outlet } from 'react-router-dom';

const StadiumIndex = () => {
    return (
        <div className="w-full h-full p-6">
            {/* 자식 라우트(AddPage, StadiumDetailPage)가 렌더링되는 지점 */}
            <Outlet /> 
        </div>
    );
};

export default StadiumIndex;