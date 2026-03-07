import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTeams } from "../../../apis/team";
import useCustomMove from "../../../hooks/useCustomMove";


/* 
{
    id: long
    name: string
    foundationDate: date
    stadiumTeam: {
        id: long
        team: { current Team }
        stadium: {
            id: long
            name: string
            address: string
            totalSeats: int
            createAt: date
            updateAt: date
        }
        idHome: bool
        priority: int
    }
}

*/
const initState = []

const HomePage = () => {
    const navigate = useNavigate();
    const {page, size, refresh} = useCustomMove()
    const [teams, setTeams] = useState(initState);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 팀 목록 조회
    const fetchTeams = async () => {
        try {
            setLoading(true);
            const data = await getTeams({page, size});
            setTeams(data);
        } catch (err) {
            setError(err.message);
            console.error('팀 목록 조회 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, [page, size, refresh]);

    // 팀 추가 버튼 클릭 핸들러
    const handleAddTeam = () => {
        navigate('/admin/teams/add');
    };

    // 팀 카드 클릭 핸들러
    const handleTeamClick = (teamId) => {
        navigate(`/admin/teams/${teamId}`);
    };

    return (
        <div className="p-6">
            {/* 헤더: 제목 + 팀 추가 버튼 */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">팀 관리</h1>
                <button
                    onClick={handleAddTeam}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                    + 팀 추가
                </button>
            </div>

            {/* 로딩 상태 */}
            {loading && (
                <div className="text-center text-gray-500 py-12">
                    로딩 중...
                </div>
            )}

            {/* 에러 상태 */}
            {error && (
                <div className="text-center text-red-500 py-12">
                    에러가 발생했습니다: {error}
                </div>
            )}

            {/* 팀 리스트: 가로 3칸 그리드 */}
            {!loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {teams.map((team) => (
                        <div
                            key={team.id}
                            onClick={() => handleTeamClick(team.id)}
                            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        >
                            <h3 className="text-lg font-semibold mb-2">{team.name}</h3>
                            <p className="text-gray-600 text-sm">{team.description || '설명 없음'}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* 팀이 없는 경우 메시지 */}
            {!loading && !error && teams.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                    등록된 팀이 없습니다.
                </div>
            )}
        </div>
    );
};

export default HomePage;
