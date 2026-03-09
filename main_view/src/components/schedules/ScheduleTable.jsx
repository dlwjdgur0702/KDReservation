import Icons from '../team/Icons';

const ScheduleTable = ({
    schedules = [],
    loading = false,
    onEdit,
    onDelete
}) => {
    // 경기 상태 계산
    const getMatchStatus = (matchDate) => {
        const now = new Date();
        const match = new Date(matchDate);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const matchDay = new Date(match.getFullYear(), match.getMonth(), match.getDate());

        if (matchDay < today) return { label: '종료', className: 'bg-gray-500/20 text-gray-400' };
        if (matchDay.getTime() === today.getTime()) return { label: '진행중', className: 'bg-primary/20 text-primary' };
        return { label: '예정', className: 'bg-blue-500/20 text-blue-400' };
    };

    // 날짜 포맷팅
    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    // 제목 생성
    const getTitle = (schedule) => {
        const homeTeam = schedule.match?.homeTeam?.name || '홈팀';
        const awayTeam = schedule.match?.awayTeam?.name || '어웨이팀';
        return `${homeTeam} vs ${awayTeam}`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Icons.loading className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (schedules.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Icons.calendar className="w-16 h-16 mb-4 opacity-50" />
                <p className="text-lg">경기 일정이 없습니다</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-dark-border/50">
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-16">ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">제목</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-24">홈팀</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-24">어웨이팀</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-28">경기장</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-36">경기일시</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-20">상태</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-400 w-28">액션</th>
                    </tr>
                </thead>
                <tbody>
                    {schedules.map((schedule) => {
                        const status = getMatchStatus(schedule.matchDate);
                        return (
                            <tr
                                key={schedule.id}
                                className="border-b border-dark-border/30 hover:bg-dark-border/20 transition-colors"
                            >
                                <td className="px-4 py-4 text-sm text-gray-400">{schedule.id}</td>
                                <td className="px-4 py-4 text-sm font-medium text-white">{getTitle(schedule)}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{schedule.match?.homeTeam?.name || '-'}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{schedule.match?.awayTeam?.name || '-'}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{schedule.match?.stadium?.name || '-'}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{formatDateTime(schedule.matchDate)}</td>
                                <td className="px-4 py-4">
                                    <span className={`px-2 py-1 text-xs rounded-full ${status.className}`}>
                                        {status.label}
                                    </span>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            onClick={() => onEdit(schedule.id)}
                                            className="p-2 text-gray-400 hover:text-primary transition-colors"
                                            title="수정"
                                        >
                                            <Icons.edit className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(schedule.id)}
                                            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                                            title="삭제"
                                        >
                                            <Icons.trash className="w-5 h-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default ScheduleTable;
