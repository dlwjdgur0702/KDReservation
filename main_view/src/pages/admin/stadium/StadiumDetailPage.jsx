// src/pages/admin/stadium/StadiumDetailPage.jsx
import { useEffect, useState } from 'react';
import { stadiumActions } from "../../../store"; // 작성하신 액션 경로

const StadiumDetailPage = () => {
    const [stadium, setStadium] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHomeStadium = async () => {
            try {
                // Redis에 저장된 홈팀 정보를 바탕으로 구장을 가져오는 API 호출
                // 백엔드 엔드포인트가 /api/admin/stadiums/home 같은 식이어야 함
                const data = await stadiumActions.getHome(); 
                setStadium(data);
            } catch (err) {
                console.error("구장 정보를 불러오는데 실패했습니다.", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHomeStadium();
    }, []);

    if (loading) return <div>로딩 중... (Redis에서 정보를 찾는 중)</div>;
    if (!stadium) return <div>등록된 홈구장 정보가 없습니다.</div>;

    return (
        <div>
            {/* 여기에 기획안 2번처럼 디자인 구현 */}
            <h1>{stadium.name} 관리자 패널</h1>
            {/* 상단 박스 4개 및 하단 섹션 리스트 구성 */}
        </div>
    );
};