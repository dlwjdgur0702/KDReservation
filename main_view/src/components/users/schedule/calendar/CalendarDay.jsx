import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCalendarStore } from '@/store/calendar';
import { scheduleSelectors, useScheduleStore } from '@/store';

const CalendarDay = ({ day, year, month }) => {
    const navigate = useNavigate();
    const schedule = scheduleSelectors.useCurrentSchedule()
    const { schedulesByDate } = useCalendarStore();
    const [showScheduleList, setShowScheduleList] = useState(false);
    const [currentScheduleIndex, setCurrentScheduleIndex] = useState(0);


    // 스케줄과 같은 날짜 확인
    const isScheduleDate = () => {
        if (!schedule) return false;
        const scheduleDate = new Date(schedule.matchDate);
        return scheduleDate.getDate() === day &&
               scheduleDate.getMonth() + 1 === month &&
               scheduleDate.getFullYear() === year;
    }

    // 오늘 날짜 확인
    const isToday = () => {
        const now = new Date();
        return day === now.getDate() &&
               month === now.getMonth() + 1 &&
               year === now.getFullYear();
    };

    // 토/일 확인
    const isWeekend = () => {
        const date = new Date(year, month - 1, day);
        const dayOfWeek = date.getDay(); // 0 = 일, 6 = 토
        return dayOfWeek === 0 || dayOfWeek === 6;
    };

    // 해당 날짜의 경기 확인
    const getDateKey = () => {
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    };

    const schedules = day ? schedulesByDate.get(getDateKey()) || [] : [];
    const hasMatches = schedules.length > 0;

    // 날짜 클릭 핸들러
    const handleClick = () => {
        if (hasMatches) {
            if (schedules.length === 1) {
                // 경기가 1개면 바로 상세 페이지로 이동
                navigate(`/detail/${schedules[0].id}`);
            } else {
                // 경기가 여러 개면 리스트 토글
                setShowScheduleList(!showScheduleList);
            }
        }
    };

    // 스케줄 선택 핸들러
    const handleScheduleClick = (e, scheduleId) => {
        e.stopPropagation();
        navigate(`/detail/${scheduleId}`);
    };

    // 이전/다음 스케줄 네비게이션
    const handlePrevSchedule = (e) => {
        e.stopPropagation();
        setCurrentScheduleIndex((prev) => prev > 0 ? prev - 1 : schedules.length - 1);
    };

    const handleNextSchedule = (e) => {
        e.stopPropagation();
        setCurrentScheduleIndex((prev) => (prev + 1) % schedules.length);
    };

    if (!day) {
        return <div className="aspect-square" />;
    }

    return (
        <button
            onClick={handleClick}
            className={`
                aspect-square rounded-lg p-1 flex flex-col items-center justify-center
                transition-all duration-200 relative
                ${isScheduleDate() ? 'bg-[#4a7c59] text-white' : 'bg-white hover:bg-[#f5f1ea]'}
                ${hasMatches ? 'cursor-pointer shadow-sm hover:shadow-md' : 'cursor-default'}
            `}
        >
            {/* 날짜 */}
            <div className={`absolute flex items-center justify-center w-7 h-7 rounded-full ${isToday() ? 'bg-[#4a7c59]' : ''}`}>
                <span className={`text-sm font-medium relative z-0 ${
                    isScheduleDate() ? 'text-white' : isToday() ? 'text-white' : isWeekend() ? 'text-stone-400' : 'text-stone-700' 
                }`}>
                {day}
            </span>
            </div>
            

            {/* 경기 인디케이터 - 날짜 뒤에 배치 */}
            {hasMatches && !showScheduleList && (
                <div className={`
                    absolute -top-0 -right-0 w-4 h-4 flex items-center justify-center rounded-full text-[10px] font-bold z-10
                    ${isScheduleDate() ? 'bg-white text-[#4a7c59]' : 'bg-[#4a7c59] text-white'}
                `}>
                    {schedules.length}
                </div>
            )}

            {/* 다중 스케줄 리스트 표시 */}
            {showScheduleList && schedules.length > 1 && (
                <div className="absolute inset-0 bg-white rounded-lg shadow-lg p-2 z-20 flex flex-col"
                     onClick={(e) => e.stopPropagation()}>
                    {/* 네비게이션 */}
                    <div className="flex items-center justify-between mb-1 px-1">
                        <button
                            onClick={handlePrevSchedule}
                            className="p-0.5 hover:bg-gray-100 rounded text-[#4a7c59]"
                        >
                            <ChevronLeft className="text-sm" strokeWidth={2.5} />
                        </button>
                        <span className="text-xs font-medium text-[#4a7c59]">
                            {currentScheduleIndex + 1}/{schedules.length}
                        </span>
                        <button
                            onClick={handleNextSchedule}
                            className="p-0.5 hover:bg-gray-100 rounded text-[#4a7c59]"
                        >
                            <ChevronRight className="text-sm" strokeWidth={2.5} />
                        </button>
                    </div>

                    {/* 현재 스케줄 정보 */}
                    <div
                        onClick={(e) => handleScheduleClick(e, schedules[currentScheduleIndex].id)}
                        className="flex-1 bg-[#f5f1ea] rounded p-1.5 hover:bg-[#f0ece4] cursor-pointer transition-colors"
                    >
                        <p className="text-xs font-bold text-[#4a7c59] line-clamp-1">
                            {schedules[currentScheduleIndex].title || '경기'}
                        </p>
                        <p className="text-[10px] text-stone-500">
                            {schedules[currentScheduleIndex].match?.homeTeam?.name} vs {schedules[currentScheduleIndex].match?.awayTeam?.name}
                        </p>
                    </div>

                    {/* 바로가기 버튼 */}
                    <button
                        onClick={(e) => handleScheduleClick(e, schedules[currentScheduleIndex].id)}
                        className="mt-1 bg-[#4a7c59] text-white text-xs py-1 px-2 rounded hover:bg-[#3a6346] transition-colors"
                    >
                        이동
                    </button>
                </div>
            )}
        </button>
    );
};

export default CalendarDay;
