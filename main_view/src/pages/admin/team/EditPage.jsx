import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTeam, updateTeam } from "../../../apis/team";
import Icons from "../../../components/team/Icons";
import ErrorMessage from "../../../components/common/ErrorMessage";
import BackButton from "../../../components/team/BackButton";
import SectionCard from "../../../components/team/SectionCard";
import FormButtonGroup from "../../../components/team/FormButtonGroup";

const EditPage = () => {
    const { teamId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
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

    // 홈 경기장 찾기 (isHome이 true인 첫 번째 stadiumTeam)
    const getHomeStadiumTeam = (stadiumTeams) => {
        if (!stadiumTeams || stadiumTeams.length === 0) return null;
        return stadiumTeams.find(st => st.isHome) || stadiumTeams[0];
    };

    // 팀 정보 조회
    const fetchTeam = async () => {
        try {
            setFetching(true);
            const data = await getTeam(teamId);

            // 홈 stadiumTeam 찾기
            const homeStadiumTeam = getHomeStadiumTeam(data.stadiumTeams);

            // 폼 데이터 초기화
            setTeamName(data.name || "");
            setFoundationDate(data.foundationDate ? data.foundationDate.split('T')[0] : "");
            setIsHome(homeStadiumTeam?.isHome || false);
            setPriority(homeStadiumTeam?.priority?.toString() || "");

            if (homeStadiumTeam?.stadium) {
                setStadiumName(homeStadiumTeam.stadium.name || "");
                setStadiumAddress(homeStadiumTeam.stadium.address || "");
                setSeatCount(homeStadiumTeam.stadium.totalSeats?.toString() || "");
            }
        } catch (err) {
            setError(err.message || "팀 정보를 불러오는데 실패했습니다.");
            console.error('팀 상세 조회 실패:', err);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        fetchTeam();
    }, [teamId]);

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

            // Request DTO 구조에 맞춰 팀 수정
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
            await updateTeam(teamId, teamData);

            // 상세 페이지로 이동
            navigate(`/admin/teams/${teamId}`);
        } catch (err) {
            setError(err.message || "팀 수정에 실패했습니다.");
            console.error('팀 수정 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    // 취소 핸들러
    const handleCancel = () => {
        navigate(`/admin/teams/${teamId}`);
    };

    if (fetching) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-dark-border border-t-primary rounded-full animate-spin mx-auto" />
                    <p className="mt-4 text-gray-400">팀 정보를 불러오는 중...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 max-w-3xl mx-auto">
            {/* 헤더 */}
            <div className="mb-8">
                <BackButton onClick={handleCancel} text="상세로" />

                {/* 타이틀 */}
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                        <Icons.team />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">팀 수정</h1>
                        <p className="text-gray-400 text-sm mt-1">팀과 경기장 정보를 수정하세요</p>
                    </div>
                </div>
            </div>

            {/* 에러 메시지 */}
            <ErrorMessage message={error} />

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* 팀 정보 섹션 */}
                <SectionCard icon="team" title="팀 정보">
                    <div className="p-6 space-y-5">
                        {/* 팀 이름 */}
                        <div className="group">
                            <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                팀 이름
                                <span className="text-primary">*</span>
                            </label>
                            <input
                                type="text"
                                value={teamName}
                                onChange={(e) => setTeamName(e.target.value)}
                                placeholder="예: 삼성 라이온즈"
                                className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>

                        {/* 팀 설립일 & 우선순위 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                    팀 설립일
                                    <span className="text-primary">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={foundationDate}
                                    onChange={(e) => setFoundationDate(e.target.value)}
                                    className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                    우선순위
                                    <span className="text-primary">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    placeholder="예: 1"
                                    min="0"
                                    className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                />
                                <p className="mt-1.5 text-xs text-gray-500">숫자가 작을수록 높은 우선순위</p>
                            </div>
                        </div>

                        {/* 홈 팀 여부 */}
                        <div>
                            <label className="flex items-center gap-3 p-4 bg-dark-bg/30 border border-dark-border/50 rounded-xl cursor-pointer hover:border-primary/50 transition-all">
                                <input
                                    type="checkbox"
                                    checked={isHome}
                                    onChange={(e) => setIsHome(e.target.checked)}
                                    className="w-5 h-5 text-primary border-dark-border rounded focus:ring-primary focus:ring-offset-0 focus:ring-offset-dark-bg"
                                />
                                <div className="flex-1">
                                    <span className="text-sm font-medium text-white">홈 팀으로 설정</span>
                                    <p className="text-xs text-gray-500 mt-0.5">이 팀을 홈 경기장을 사용하는 팀으로 표시합니다</p>
                                </div>
                            </label>
                        </div>
                    </div>
                </SectionCard>

                {/* 경기장 정보 섹션 */}
                <SectionCard icon="stadium" title="경기장 정보">
                    <div className="p-6 space-y-5">
                        {/* 경기장 이름 */}
                        <div>
                            <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                경기장 이름
                                <span className="text-primary">*</span>
                            </label>
                            <input
                                type="text"
                                value={stadiumName}
                                onChange={(e) => setStadiumName(e.target.value)}
                                placeholder="예: 대구삼성라이온즈파크"
                                className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>

                        {/* 경기장 주소 */}
                        <div>
                            <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                경기장 주소
                                <span className="text-primary">*</span>
                            </label>
                            <input
                                type="text"
                                value={stadiumAddress}
                                onChange={(e) => setStadiumAddress(e.target.value)}
                                placeholder="예: 대구 북구 칠성로 120"
                                className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>

                        {/* 좌석 수 */}
                        <div>
                            <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                좌석 수
                                <span className="text-primary">*</span>
                            </label>
                            <input
                                type="number"
                                value={seatCount}
                                onChange={(e) => setSeatCount(e.target.value)}
                                placeholder="예: 24000"
                                min="1"
                                className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>
                    </div>
                </SectionCard>

                {/* 버튼 그룹 */}
                <FormButtonGroup
                    onCancel={handleCancel}
                    loading={loading}
                    submitText="저장"
                />
            </form>
        </div>
    );
};

export default EditPage;
