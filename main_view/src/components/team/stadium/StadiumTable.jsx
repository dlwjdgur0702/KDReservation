// main_view/src/components/team/stadium/StadiumTable.jsx
import ToggleSwitch from "../../common/toggle/ToggleSwitch";
import Icons from "../Icons";

const StadiumTable = ({
    stadiumTeams = [],
    onToggleHome,
    onUpdatePriority,
    onRemove,
}) => {
    if (stadiumTeams.length === 0) {
        return (
            <div className="p-12 text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-dark-bg/50 flex items-center justify-center">
                    <Icons.stadium className="w-10 h-10 text-gray-600" />
                </div>
                <p className="text-gray-500 font-medium">
                    등록된 경기장이 없습니다.
                </p>
                <p className="text-gray-600 text-sm mt-1">
                    위에서 경기장을 추가해주세요.
                </p>
            </div>
        );
    }

    return (
        <div className="divide-y divide-dark-border/30">
            {stadiumTeams.map((st) => (
                <div
                    key={st.id}
                    className="group flex items-center gap-4 px-6 py-4 hover:bg-dark-bg/20 transition-all duration-200">
                    {/* 경기장 정보 */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <h4 className="text-base font-semibold text-white truncate">
                                {st.stadium?.name || "-"}
                            </h4>
                            {st.isHome && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-primary/20 text-primary border border-primary/30">
                                    HOME
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-400 truncate mt-0.5 flex items-center gap-1">
                            <Icons.mapPin className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>{st.stadium?.address || "-"}</span>
                        </p>
                    </div>

                    {/* 홈 구장 토글 */}
                    <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-dark-bg/30 border border-dark-border/30">
                        <span className="text-xs font-medium text-gray-400">
                            홈 구장
                        </span>
                        <ToggleSwitch
                            checked={st.isHome}
                            onChange={() => onToggleHome(st)}
                        />
                    </div>

                    {/* 우선순위 입력 */}
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-medium text-gray-400">
                            순위
                        </label>
                        <input
                            type="number"
                            defaultValue={st.priority ?? 0}
                            onBlur={(e) => onUpdatePriority(st, e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.target.blur();
                                }
                            }}
                            className="w-16 px-3 py-1.5 bg-dark-bg/50 border border-dark-border rounded-lg text-white text-center focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-semibold"
                        />
                    </div>

                    {/* 삭제 버튼 */}
                    <button
                        onClick={() => onRemove(st)}
                        className="group/btn p-2.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200"
                        title="등록 해제">
                        <Icons.trash className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>
    );
};

export default StadiumTable;
