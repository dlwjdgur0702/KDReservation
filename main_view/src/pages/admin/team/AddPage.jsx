import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createTeam } from "../../../apis/team";
/*
Request DTO Properties
{
    name: string,
    foundationDate: date,
    stadium : {
        name: string
        address: string
        totalSeats: int
    },
    isHome: bool,
    priority: int,
}
*/

const AddPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 팀 폼 상태
    const [teamName, setTeamName] = useState("");
    const [foundationDate, setFoundationDate] = useState("");
    const [isHome, setIsHome] = useState(false);
    const [priority, setPriority] = useState("");

    // 경기장 폼 상태
    const [stadiumName, setStadiumName] = useState("");
    const [stadiumAddress, setStadiumAddress] = useState("");
    const [seatCount, setSeatCount] = useState("");

    // 폼 제출 핸들러
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        // 유효성 검사
        if (!teamName.trim()) {
            setError("팀 이름을 입력해주세요.");
            return;
        }
        if (!foundationDate) {
            setError("설립일을 입력해주세요.");
            return;
        }
        if (stadiumName.trim() === "") {
            setError("경기장 이름을 입력해주세요.");
            return;
        }
        if (stadiumAddress.trim() === "") {
            setError("경기장 주소를 입력해주세요.");
            return;
        }
        const seatCountNum = parseInt(seatCount);
        if (!seatCount || isNaN(seatCountNum) || seatCountNum <= 0) {
            setError("좌석 수를 올바르게 입력해주세요.");
            return;
        }
        if (!priority || parseInt(priority) < 0) {
            setError("우선순위를 올바르게 입력해주세요.");
            return;
        }

        try {
            setLoading(true);

            // Request DTO 구조에 맞춰 팀 생성
            const teamData = {
                name: teamName,
                foundationDate: new Date(foundationDate).toISOString(),
                stadium: {
                    name: stadiumName,
                    address: stadiumAddress,
                    totalSeats: seatCountNum
                },
                isHome: isHome,
                priority: priority ? parseInt(priority) : null
            };
            // console.log(teamData);
            await createTeam(teamData);

            // 목록 페이지로 이동
            navigate('/admin/teams');
        } catch (err) {
            setError(err.message || "팀 생성에 실패했습니다.");
            console.error('팀 생성 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    // 취소 핸들러
    const handleCancel = () => {
        navigate('/admin/teams');
    };

    return (
        <div className="p-6">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">팀 추가</h1>

                {/* 에러 메시지 */}
                {error && (
                    <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 팀 정보 섹션 */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h2 className="text-lg font-semibold mb-4">팀 정보</h2>

                        {/* 팀 이름 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                팀 이름 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={teamName}
                                onChange={(e) => setTeamName(e.target.value)}
                                placeholder="예: 삼성 라이온즈"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* 팀 설립일 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                팀 설립일 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                value={foundationDate}
                                onChange={(e) => setFoundationDate(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* 홈 팀 여부 */}
                        <div className="mb-4">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={isHome}
                                    onChange={(e) => setIsHome(e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <span className="ml-2 text-sm font-medium text-gray-700">홈 팀</span>
                            </label>
                        </div>

                        {/* 우선순위 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                우선순위 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                placeholder="예: 1"
                                min="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <p className="mt-1 text-xs text-gray-500">숫자가 작을수록 높은 우선순위</p>
                        </div>
                    </div>

                    {/* 경기장 정보 섹션 */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h2 className="text-lg font-semibold mb-4">경기장 정보</h2>

                        {/* 경기장 이름 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                경기장 이름 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={stadiumName}
                                onChange={(e) => setStadiumName(e.target.value)}
                                placeholder="예: 대구삼성라이온즈파크"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* 경기장 주소 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                경기장 주소 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={stadiumAddress}
                                onChange={(e) => setStadiumAddress(e.target.value)}
                                placeholder="예: 대구 북구 칠성로 120"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* 좌석 수 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                좌석 수 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                value={seatCount}
                                onChange={(e) => setSeatCount(e.target.value)}
                                placeholder="예: 24000"
                                min="1"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* 버튼 그룹 */}
                    <div className="flex justify-end gap-4">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={loading}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                            취소
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50"
                        >
                            {loading ? "저장 중..." : "확인"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddPage;