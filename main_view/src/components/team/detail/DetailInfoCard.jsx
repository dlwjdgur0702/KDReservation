// main_view/src/components/team/detail/DetailInfoCard.jsx
import Icons from "../../common/Icons";

/**
 * 디테일 페이지 정보 카드 컴포넌트
 *
 * @param {Object} props
 * @param {string} props.icon - 아이콘 이름 (Icons 객체의 키)
 * @param {string} props.title - 카드 타이틀
 * @param {Array<{
 *   icon: string,
 *   label: string,
 *   value: string|ReactNode,
 *   color?: 'primary'|'blue'|'purple'|'cyan'|'amber'|'rose',
 *   badge?: { text: string, variant?: 'default'|'success'|'primary' }
 * }>} props.fields - 정보 필드들
 * @param {string} props.width - 카드 넓이 (Tailwind CSS 클래스, 기본값: '')
 * @param {string} props.itemHeight - 각 필드 높이 (Tailwind CSS 클래스, 기본값: 'py-4')
 * @param {ReactNode} props.emptyState - 비어있는 상태 UI
 */
const DetailInfoCard = ({
    icon,
    title,
    fields = [],
    width = "",
    itemHeight = "py-4",
    emptyState = null,
}) => {
    const IconComponent = Icons[icon];

    // 색상별 클래스 매핑
    const colorClasses = {
        primary: {
            bg: "from-primary/20 to-primary/5",
            border: "border-primary/10",
            iconColor: "text-primary",
        },
        blue: {
            bg: "from-blue-500/20 to-blue-500/5",
            border: "border-blue-500/10",
            iconColor: "text-blue-400",
        },
        purple: {
            bg: "from-purple-500/20 to-purple-500/5",
            border: "border-purple-500/10",
            iconColor: "text-purple-400",
        },
        cyan: {
            bg: "from-cyan-500/20 to-cyan-500/5",
            border: "border-cyan-500/10",
            iconColor: "text-cyan-400",
        },
        amber: {
            bg: "from-amber-500/20 to-amber-500/5",
            border: "border-amber-500/10",
            iconColor: "text-amber-400",
        },
        rose: {
            bg: "from-rose-500/20 to-rose-500/5",
            border: "border-rose-500/10",
            iconColor: "text-rose-400",
        },
    };

    return (
        <div className={`bg-dark-surface/60 backdrop-blur-md border border-dark-border/40 rounded-2xl overflow-hidden shadow-xl shadow-black/20 ${width}`}>
            {/* 헤더 */}
            <div className="relative px-6 py-4 border-b border-dark-border/40">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent"></div>
                <div className="relative flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg"></div>
                        <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-primary/25 to-primary/10 border border-primary/20">
                            <IconComponent className="w-5 h-5 text-primary" />
                        </div>
                    </div>
                    <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
                </div>
            </div>

            {/* 필드들 */}
            {fields.length > 0 ? (
                <div className="divide-y divide-dark-border/50">
                    {fields.map((field, index) => {
                        const FieldIcon = Icons[field.icon];
                        const colors = colorClasses[field.color || "primary"];

                        return (
                            <div
                                key={index}
                                className={`flex items-center gap-4 px-6 ${itemHeight} hover:bg-dark-bg/30 transition-colors duration-200`}
                            >
                                {/* 아이콘 */}
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.bg} flex items-center justify-center border ${colors.border} flex-shrink-0`}>
                                    {field.icon === "#" ? (
                                        <span className={`text-sm font-black ${colors.iconColor}`}>#</span>
                                    ) : (
                                        <FieldIcon className={`w-5 h-5 ${colors.iconColor}`} />
                                    )}
                                </div>

                                {/* 내용 */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-0.5">
                                        {field.label}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <p className="text-base font-medium text-white truncate">
                                            {field.value}
                                        </p>
                                        {field.badge && (
                                            <span className={`
                                                inline-flex items-center px-2 py-0.5 rounded text-xs font-medium flex-shrink-0
                                                ${field.badge.variant === 'success'
                                                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                    : field.badge.variant === 'primary'
                                                        ? 'bg-primary/20 text-primary border border-primary/30'
                                                        : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                                                }
                                            `}>
                                                {field.badge.text}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : emptyState ? (
                emptyState
            ) : (
                <div className="p-10 text-center">
                    <p className="text-gray-500 text-sm">정보가 없습니다.</p>
                </div>
            )}
        </div>
    );
};

export default DetailInfoCard;
