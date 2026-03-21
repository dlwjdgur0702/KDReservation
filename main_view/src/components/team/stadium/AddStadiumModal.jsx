// main_view/src/components/team/stadium/AddStadiumModal.jsx
import { useState, useEffect } from "react";
import Icons from "../Icons";
import { Modal } from "../../../components/common";

const AddStadiumModal = ({
    isOpen,
    onClose,
    onAdd,
    existingStadiumIds = [],
}) => {
    const [allStadiums, setAllStadiums] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedStadiumId, setSelectedStadiumId] = useState("");
    const [isHome, setIsHome] = useState(false);
    const [priority, setPriority] = useState(1);
    const [adding, setAdding] = useState(false);

    // 전체 경기장 목록 조회
    useEffect(() => {
        if (!isOpen) return;

        const fetchStadiums = async () => {
            setLoading(true);
            try {
                // @ts-expect-error - .js file import
                const { getStadiums } =
                    await import("../../../apis/stadium.js");
                const data = await getStadiums();
                setAllStadiums(data);
            } catch (err) {
                console.error("경기장 목록 조회 실패:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchStadiums();
    }, [isOpen]);

    // 모달이 열릴 때 선택 초기화
    useEffect(() => {
        if (isOpen) {
            setSelectedStadiumId("");
            setIsHome(false);
            setPriority(1);
        }
    }, [isOpen]);

    // 이미 등록된 경기장 필터링
    const availableStadiums = allStadiums.filter(
        (stadium) => !existingStadiumIds.includes(stadium.id),
    );

    const selectedStadium = availableStadiums.find(
        (s) => s.id === Number(selectedStadiumId),
    );

    const handleAdd = async () => {
        if (!selectedStadiumId) return;

        setAdding(true);
        try {
            await onAdd(Number(selectedStadiumId), isHome, priority);
            setSelectedStadiumId("");
            setIsHome(false);
            setPriority(1);
            onClose();
        } catch (err) {
            console.error("경기장 등록 실패:", err);
        } finally {
            setAdding(false);
        }
    };

    const footer = (
        <>
            <button
                onClick={onClose}
                disabled={adding}
                className="px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-150 disabled:opacity-50">
                취소
            </button>
            <button
                onClick={handleAdd}
                disabled={!selectedStadiumId || adding}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed">
                {adding ? (
                    <>
                        <Icons.loading className="w-4 h-4" />
                        <span>등록 중...</span>
                    </>
                ) : (
                    <>
                        <Icons.check className="w-4 h-4" />
                        <span>등록</span>
                    </>
                )}
            </button>
        </>
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="경기장 등록"
            description="팀에 추가할 경기장을 선택하세요"
            icon={Icons.stadium}
            size="sm"
            footer={footer}>
            {loading ? (
                <div className="flex items-center justify-center py-10">
                    <div className="w-9 h-9 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
            ) : availableStadiums.length === 0 ? (
                <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-dark-bg border border-dark-border/50 flex items-center justify-center">
                        <Icons.stadium className="w-6 h-6 text-gray-600" />
                    </div>
                    <p className="text-gray-500 text-sm">
                        등록 가능한 경기장이 없습니다
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    {/* Select */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2.5">
                            경기장 선택
                        </label>
                        <select
                            value={selectedStadiumId}
                            onChange={(e) =>
                                setSelectedStadiumId(e.target.value)
                            }
                            disabled={adding}
                            className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none disabled:opacity-50 transition-all cursor-pointer appearance-none">
                            <option value="">
                                경기장을 선택하세요
                            </option>
                            {availableStadiums.map((stadium) => (
                                <option
                                    key={stadium.id}
                                    value={stadium.id}>
                                    {stadium.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Selected Stadium Info */}
                    {selectedStadium && (
                        <div className="p-4 rounded-xl bg-dark-bg/50 border border-dark-border/50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                            <div className="flex items-center gap-3">
                                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <Icons.stadium className="w-5 h-5 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-white">
                                        {selectedStadium.name}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-0.5 truncate">
                                        {selectedStadium.address}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 옵션 설정 - 경기장 선택 후 표시 */}
                    {selectedStadium && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
                            {/* 홈 구장 여부 */}
                            <div className="flex items-center justify-between p-4 rounded-xl bg-dark-bg/50 border border-dark-border/50">
                                <div>
                                    <p className="font-medium text-white">홈 구장으로 지정</p>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        이 경기장을 팀의 홈 구장으로 설정합니다
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsHome(!isHome)}
                                    disabled={adding}
                                    className={`
                                        relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20
                                        ${isHome ? 'bg-primary' : 'bg-gray-600'}
                                        disabled:opacity-50
                                    `}>
                                    <span
                                        className={`
                                            inline-block h-4 w-4 transform rounded-full bg-white transition duration-200
                                            ${isHome ? 'translate-x-6' : 'translate-x-1'}
                                        `}
                                    />
                                </button>
                            </div>

                            {/* 우선순위 */}
                            <div className="p-4 rounded-xl bg-dark-bg/50 border border-dark-border/50">
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    우선순위
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="99"
                                    value={priority}
                                    onChange={(e) => setPriority(Number(e.target.value))}
                                    disabled={adding}
                                    className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none disabled:opacity-50"
                                />
                                <p className="text-xs text-gray-500 mt-1.5">
                                    숫자가 작을수록 높은 우선순위입니다
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </Modal>
    );
};

export default AddStadiumModal;
