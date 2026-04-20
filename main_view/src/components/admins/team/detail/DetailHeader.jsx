// main_view/src/components/team/detail/DetailHeader.jsx
import {Icons} from "@/components";
import ImageView from "@/components/common/ImageView";

/**
 * 디테일 페이지 헤더 컴포넌트
 *
 * @param {Object} props
 * @param {string} props.title - 메인 타이틀
 * @param {string} props.initial - 아바타에 표시할 초기 문자 (1글자)
 * @param {string} props.logoUrl - 로고 이미지 URL
 * @param {() => void} props.onLogoClick - 로고 클릭 핸들러
 * @param {Array<{label: string, value: string, icon?: string}>} props.badges - 하단에 표시할 배지들
 * @param {Array<{label: string, icon: any, onClick: () => void, variant?: 'default'|'danger'}>} props.actions - 액션 버튼들
 * @param {boolean} props.showHomeBadge - 홈 배지 표시 여부
 */
const DetailHeader = ({
    title,
    initial,
    logo = null,
    onLogoClick = null,
    badges = [],
    actions = [],
    showHomeBadge = false,
}) => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 mt-4">
            {/* 프로필 영역 */}
            <div className="flex items-center gap-5">
                {/* 아바타 또는 로고 */}
                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/40 rounded-2xl blur-lg opacity-40"></div>
                    <div
                        className={`
                            relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 via-primary/20 to-primary/10
                            flex items-center justify-center border-2 border-primary/30 backdrop-blur-sm overflow-hidden p-1
                            ${onLogoClick ? 'cursor-pointer hover:scale-105 transition-transform duration-200' : ''}
                        `}
                        onClick={onLogoClick}
                        title={onLogoClick ? "로고 수정" : ""}
                    >
                        {logo ? (
                            <ImageView 
                                image={logo}
                                alt={title}
                                className="w-full h-full object-contain rounded-xl"
                                byURL={logo.id > 10 ? false : true}
                                onError={(e) => {

                                }}
                            />
                            // <img
                            //     src={logoUrl}
                            //     alt={title}
                            //     className="w-full h-full object-contain rounded-xl"
                                
                            // />
                        ) : (
                            <span className="text-4xl font-black text-primary tracking-tight">
                                {initial?.charAt(0)?.toUpperCase() || "?"}
                            </span>
                        )}
                    </div>
                    {/* 홈 배지 */}
                    {showHomeBadge && (
                        <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full border-2 border-dark-bg flex items-center justify-center shadow-lg">
                            <Icons.home className="w-3.5 h-3.5 text-dark-bg" />
                        </div>
                    )}
                </div>

                {/* 타이틀 정보 */}
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tight">
                        {title}
                    </h1>
                    {/* 배지들 */}
                    {badges.length > 0 && (
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                            {badges.map((badge, index) => (
                                <span
                                    key={index}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 border border-primary/20">
                                    {badge.icon && <badge.icon className="w-3.5 h-3.5 text-primary" />}
                                    <span className="text-xs font-medium text-primary">
                                        {badge.value}
                                    </span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* 액션 버튼 그룹 */}
            {actions.length > 0 && (
                <div className="flex items-center gap-3 sm:self-center">
                    {actions.map((action, index) => (
                        <button
                            key={index}
                            onClick={action.onClick}
                            className={`
                                group relative flex items-center gap-2.5 px-5 py-2.5 rounded-xl transition-all duration-300
                                ${action.variant === 'danger'
                                    ? 'bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 hover:border-red-500/40'
                                    : 'bg-dark-surface border border-dark-border hover:border-primary/50 hover:bg-primary/5'
                                }
                            `}
                        >
                            {action.variant !== 'danger' && (
                                <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            )}
                            <action.icon
                                className={`
                                    w-4 h-4 transition-colors duration-300 relative
                                    ${action.variant === 'danger'
                                        ? 'text-red-400 group-hover:text-red-300'
                                        : 'text-gray-400 group-hover:text-primary'
                                    }
                                `}
                            />
                            <span
                                className={`
                                    text-sm font-medium transition-colors duration-300 relative
                                    ${action.variant === 'danger'
                                        ? 'text-red-400 group-hover:text-red-300'
                                        : 'text-gray-300 group-hover:text-white'
                                    }
                                `}
                            >
                                {action.label}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DetailHeader;
