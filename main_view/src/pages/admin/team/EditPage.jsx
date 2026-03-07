import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTeam, updateTeam } from "../../../apis/team";

// SVG 아이콘 컴포넌트
const Icons = {
    arrowLeft: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
    ),
    team: () => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
    ),
    stadium: () => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h19.5M2.25 19.5h19.5M2.25 9l9-6.75 9 6.75m-18 6L12 12.75l9 2.25" />
        </svg>
    ),
    check: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
    ),
    x: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
    error: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008h-.008v-.008z" />
        </svg>
    ),
    loading: () => (
        <svg className="animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
    ),
};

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
                {/* 뒤로가기 버튼 */}
                <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-4 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">←</span>
                    <span className="text-sm">상세로</span>
                </button>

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
            {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 animate-fade-in">
                    <Icons.error />
                    <div className="flex-1">
                        <p className="text-red-400 font-medium">입력 오류</p>
                        <p className="text-red-300/80 text-sm mt-1">{error}</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* 팀 정보 섹션 */}
                <div className="bg-dark-surface/50 backdrop-blur-sm border border-dark-border/50 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-dark-border/50 bg-gradient-to-r from-primary/10 to-transparent">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/20">
                                <Icons.team />
                            </div>
                            <h2 className="text-lg font-semibold text-white">팀 정보</h2>
                        </div>
                    </div>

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
                </div>

                {/* 경기장 정보 섹션 */}
                <div className="bg-dark-surface/50 backdrop-blur-sm border border-dark-border/50 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-dark-border/50 bg-gradient-to-r from-primary/10 to-transparent">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/20">
                                <Icons.stadium />
                            </div>
                            <h2 className="text-lg font-semibold text-white">경기장 정보</h2>
                        </div>
                    </div>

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
                </div>

                {/* 버튼 그룹 */}
                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Icons.x />
                        <span>취소</span>
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Icons.loading />
                                <span>저장 중...</span>
                            </>
                        ) : (
                            <>
                                <Icons.check />
                                <span>저장</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditPage;
