import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createTeam } from "../../../apis/team";
import { getStadiums } from "../../../apis/stadium";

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
    plus: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    ),
    trash: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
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
    home: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
        </svg>
    ),
    chevronDown: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
    ),
};

const AddPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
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

    // 기존 경기장 목록 조회
    useEffect(() => {
        const fetchStadiums = async () => {
            try {
                const data = await getStadiums();
                setExistingStadiums(data);
            } catch (err) {
                console.error('경기장 목록 조회 실패:', err);
            }
        };
        fetchStadiums();
    }, []);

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
        const updated = stadiums.filter((_, i) => i !== index);
        setStadiums(updated);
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

            // Request DTO 구조에 맞춰 팀 생성
            const teamData = {
                name: teamName,
                foundationDate: new Date(foundationDate).toISOString(),
                stadiumTeams: stadiums
            };
            console.log(teamData)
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
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
            {/* 헤더 */}
            <div className="mb-8">
                {/* 뒤로가기 버튼 */}
                <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-4 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">←</span>
                    <span className="text-sm">목록으로</span>
                </button>

                {/* 타이틀 */}
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                        <Icons.team />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">새 팀 추가</h1>
                        <p className="text-gray-400 text-sm mt-1">팀과 경기장 정보를 입력하세요</p>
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
                </div>

                {/* 경기장 정보 섹션 */}
                <div className="bg-dark-surface/50 backdrop-blur-sm border border-dark-border/50 rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-dark-border/50 bg-gradient-to-r from-primary/10 to-transparent">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/20">
                                <Icons.stadium />
                            </div>
                            <h2 className="text-lg font-semibold text-white">경기장 정보</h2>
                            <span className="text-sm text-gray-400 ml-2">
                                ({stadiums.length}개 추가됨)
                            </span>
                        </div>
                    </div>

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
                                                    <span className="text-white font-medium">
                                                        {item.stadium?.name || "경기장"}
                                                    </span>
                                                    {item.isHome && (
                                                        <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">
                                                            홈
                                                        </span>
                                                    )}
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
                                    <select
                                        value={selectedStadiumId}
                                        onChange={(e) => setSelectedStadiumId(e.target.value)}
                                        className="flex-1 px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    >
                                        <option value="">기존 경기장 선택</option>
                                        {existingStadiums.map(stadium => (
                                            <option key={stadium.id} value={stadium.id}>
                                                {stadium.name} ({stadium.address})
                                            </option>
                                        ))}
                                    </select>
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
                                <span>팀 추가</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddPage;
