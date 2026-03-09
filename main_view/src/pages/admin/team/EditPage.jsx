import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTeam, updateTeam } from "../../../apis/team";
import { getStadiums } from "../../../apis/stadium";
import Icons from "../../../components/team/Icons";
import ErrorMessage from "../../../components/common/ErrorMessage";
import BackButton from "../../../components/team/BackButton";
import SectionCard from "../../../components/team/SectionCard";

const EditPage = () => {
    const { teamId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState(null);

    // 팀 폼 상태
    const [teamName, setTeamName] = useState("");
    const [foundationDate, setFoundationDate] = useState("");

    // 경기장 관련 상태
    const [stadiums, setStadiums] = useState([]); // 추가된 경기장 리스트
    const [existingStadiums, setExistingStadiums] = useState([]); // 기존 경기장 목록
    const [selectedStadiumId, setSelectedStadiumId] = useState(""); // 선택한 기존 경기장
    const [showNewStadiumForm, setShowNewStadiumForm] = useState(false); // 새 경기장 폼 표시

    // 새 경기장 폼 상태
    const [newStadium, setNewStadium] = useState({
        name: "",
        address: "",
        totalSeats: "",
        isHome: false,
        priority: ""
    });

    // 팀 정보 및 기존 경기장 목록 조회
    useEffect(() => {
        const fetchData = async () => {
            try {
                setFetching(true);

                // 병렬로 데이터 조회
                const [teamData, stadiumsData] = await Promise.all([
                    getTeam(teamId),
                    getStadiums()
                ]);

                // 팀 정보로 폼 초기화
                setTeamName(teamData.name || "");
                setFoundationDate(teamData.foundationDate ? teamData.foundationDate.split('T')[0] : "");

                // stadiumTeams 초기화
                if (teamData.stadiumTeams && teamData.stadiumTeams.length > 0) {
                    setStadiums(teamData.stadiumTeams.map(st => ({
                        stadium: st.stadium,
                        isHome: st.isHome,
                        priority: st.priority
                    })));
                }

                // 기존 경기장 목록 설정 (이미 추가된 경기장 제외)
                const addedStadiumIds = teamData.stadiumTeams?.map(st => st.stadium?.id) || [];
                setExistingStadiums(stadiumsData.filter(s => !addedStadiumIds.includes(s.id)));
            } catch (err) {
                setError(err.message || "데이터를 불러오는데 실패했습니다.");
                console.error('데이터 조회 실패:', err);
            } finally {
                setFetching(false);
            }
        };
        fetchData();
    }, [teamId]);

    // 기존 경기장 선택 핸들러
    const handleAddExistingStadium = () => {
        if (!selectedStadiumId) return;

        const selectedStadium = existingStadiums.find(s => s.id === parseInt(selectedStadiumId));
        if (!selectedStadium) return;

        // 이미 추가된 경기장인지 확인
        if (stadiums.some(s => s.stadium?.id === selectedStadium.id)) {
            setError("이미 추가된 경기장입니다.");
            return;
        }

        setStadiums([...stadiums, {
            stadium: selectedStadium,
            isHome: false,
            priority: stadiums.length + 1
        }]);
        setSelectedStadiumId("");
        setError(null);
    };

    // 새 경기장 추가 핸들러
    const handleAddNewStadium = () => {
        if (!newStadium.name.trim()) {
            setError("경기장 이름을 입력해주세요.");
            return;
        }
        if (!newStadium.address.trim()) {
            setError("경기장 주소를 입력해주세요.");
            return;
        }
        const seatCount = parseInt(newStadium.totalSeats);
        if (!newStadium.totalSeats || isNaN(seatCount) || seatCount <= 0) {
            setError("좌석 수를 올바르게 입력해주세요.");
            return;
        }
        if (!newStadium.priority || parseInt(newStadium.priority) < 0) {
            setError("우선순위를 올바르게 입력해주세요.");
            return;
        }

        setStadiums([...stadiums, {
            stadium: {
                name: newStadium.name,
                address: newStadium.address,
                totalSeats: seatCount
            },
            isHome: newStadium.isHome,
            priority: parseInt(newStadium.priority)
        }]);

        // 폼 초기화
        setNewStadium({
            name: "",
            address: "",
            totalSeats: "",
            isHome: false,
            priority: (stadiums.length + 1).toString()
        });
        setShowNewStadiumForm(false);
        setError(null);
    };

    // 경기장 삭제 핸들러
    const handleRemoveStadium = (index) => {
        const removed = stadiums[index];
        const updated = stadiums.filter((_, i) => i !== index);
        setStadiums(updated);

        // 삭제된 경기장이 기존 경기장 목록에 있으면 다시 추가
        if (removed.stadium?.id) {
            setExistingStadiums([...existingStadiums, removed.stadium]);
        }
    };

    // 경기장 isHome 토글 핸들러
    const handleToggleIsHome = (index) => {
        const updated = stadiums.map((s, i) => {
            if (i === index) {
                return { ...s, isHome: !s.isHome };
            }
            // 홈 팀은 하나만 설정 가능
            if (s.isHome && !stadiums[index].isHome) {
                return { ...s, isHome: false };
            }
            return s;
        });
        setStadiums(updated);
    };

    // 경기장 priority 변경 핸들러
    const handleChangePriority = (index, value) => {
        const updated = stadiums.map((s, i) =>
            i === index ? { ...s, priority: parseInt(value) || 0 } : s
        );
        setStadiums(updated);
    };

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

        try {
            setLoading(true);

            // Request DTO 구조에 맞춰 팀 수정
            const teamData = {
                name: teamName,
                foundationDate: new Date(foundationDate).toISOString(),
                stadiumTeams: stadiums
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
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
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
                        <div>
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

                        {/* 팀 설립일 */}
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
                    </div>
                </SectionCard>

                {/* 경기장 정보 섹션 */}
                <SectionCard icon="stadium" title="경기장 정보" badge={`${stadiums.length}개 추가됨`}>
                    <div className="p-6 space-y-5">
                        {/* 추가된 경기장 리스트 */}
                        {stadiums.length > 0 && (
                            <div className="space-y-3">
                                <label className="text-sm font-medium text-gray-300">추가된 경기장</label>
                                {stadiums.map((item, index) => (
                                    <div
                                        key={index}
                                        className="p-4 bg-dark-bg/50 border border-dark-border/50 rounded-xl space-y-3"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-white font-medium">{item.stadium?.name || "경기장"}</span>
                                                    {item.isHome && (<span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">홈</span>)}
                                                </div>
                                                <p className="text-sm text-gray-400">
                                                    {item.stadium?.address || "-"} • {item.stadium?.totalSeats?.toLocaleString()}석
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveStadium(index)}
                                                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                                            >
                                                <Icons.trash />
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-4 pt-2 border-t border-dark-border/30">
                                            {/* 홈 팀 설정 */}
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={item.isHome}
                                                    onChange={() => handleToggleIsHome(index)}
                                                    className="w-4 h-4 text-primary border-dark-border rounded focus:ring-primary focus:ring-offset-0"
                                                />
                                                <span className="text-sm text-gray-300 flex items-center gap-1">
                                                    <Icons.home />
                                                    홈 팀
                                                </span>
                                            </label>

                                            {/* 우선순위 */}
                                            <div className="flex items-center gap-2">
                                                <label className="text-sm text-gray-300">우선순위:</label>
                                                <input
                                                    type="number"
                                                    value={item.priority}
                                                    onChange={(e) => handleChangePriority(index, e.target.value)}
                                                    min="0"
                                                    className="w-20 px-2 py-1 bg-dark-bg border border-dark-border rounded-lg text-white text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* 경기장 추가 영역 */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-300">경기장 추가</label>

                            {/* 기존 경기장 선택 */}
                            {!showNewStadiumForm && existingStadiums.length > 0 && (
                                <div className="flex gap-2">
                                    <div className="flex-1 relative">
                                        <select
                                            value={selectedStadiumId}
                                            onChange={(e) => setSelectedStadiumId(e.target.value)}
                                            className="w-full px-4 py-3 pr-12 appearance-none bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                        >
                                            <option value="">기존 경기장 선택</option>
                                            {existingStadiums.map(stadium => (
                                                <option key={stadium.id} value={stadium.id}>{stadium.name} ({stadium.address})</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleAddExistingStadium}
                                        className="px-4 py-3 bg-primary/20 hover:bg-primary/30 text-primary rounded-xl transition-colors"
                                    >
                                        <Icons.plus />
                                    </button>
                                </div>
                            )}

                            {/* 새 경기장 추가 버튼 */}
                            {!showNewStadiumForm && (
                                <button
                                    type="button"
                                    onClick={() => setShowNewStadiumForm(true)}
                                    className="w-full px-4 py-3 border border-dashed border-dark-border hover:border-primary/50 text-gray-400 hover:text-primary rounded-xl transition-all flex items-center justify-center gap-2"
                                >
                                    <Icons.plus />
                                    새 경기장 직접 추가
                                </button>
                            )}

                            {/* 새 경기장 폼 */}
                            {showNewStadiumForm && (
                                <div className="p-4 bg-dark-bg/30 border border-dark-border/50 rounded-xl space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-white">새 경기장 정보</span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowNewStadiumForm(false);
                                                setNewStadium({
                                                    name: "",
                                                    address: "",
                                                    totalSeats: "",
                                                    isHome: false,
                                                    priority: (stadiums.length + 1).toString()
                                                });
                                            }}
                                            className="p-1 text-gray-400 hover:text-white transition-colors"
                                        >
                                            <Icons.x />
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        <input
                                            type="text"
                                            value={newStadium.name}
                                            onChange={(e) => setNewStadium({ ...newStadium, name: e.target.value })}
                                            placeholder="경기장 이름"
                                            className="w-full px-3 py-2 bg-dark-bg/50 border border-dark-border rounded-lg text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                        />
                                        <input
                                            type="text"
                                            value={newStadium.address}
                                            onChange={(e) => setNewStadium({ ...newStadium, address: e.target.value })}
                                            placeholder="경기장 주소"
                                            className="w-full px-3 py-2 bg-dark-bg/50 border border-dark-border rounded-lg text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                        />
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                type="number"
                                                value={newStadium.totalSeats}
                                                onChange={(e) => setNewStadium({ ...newStadium, totalSeats: e.target.value })}
                                                placeholder="좌석 수"
                                                min="1"
                                                className="w-full px-3 py-2 bg-dark-bg/50 border border-dark-border rounded-lg text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                            />
                                            <input
                                                type="number"
                                                value={newStadium.priority}
                                                onChange={(e) => setNewStadium({ ...newStadium, priority: e.target.value })}
                                                placeholder="우선순위"
                                                min="0"
                                                className="w-full px-3 py-2 bg-dark-bg/50 border border-dark-border rounded-lg text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                            />
                                        </div>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={newStadium.isHome}
                                                onChange={(e) => setNewStadium({ ...newStadium, isHome: e.target.checked })}
                                                className="w-4 h-4 text-primary border-dark-border rounded focus:ring-primary focus:ring-offset-0"
                                            />
                                            <span className="text-sm text-gray-300">홈 팀으로 설정</span>
                                        </label>
                                        <button
                                            type="button"
                                            onClick={handleAddNewStadium}
                                            className="w-full px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors text-sm font-medium"
                                        >
                                            경기장 추가
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </SectionCard>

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
