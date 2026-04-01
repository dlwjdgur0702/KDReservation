import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCalendarStore } from '@/store/calendar';

const CalendarHeader = () => {
    const {
        currentYear,
        currentMonth,
        previousMonth,
        nextMonth,
        goToToday,
    } = useCalendarStore();

    const monthNames = [
        '1월', '2월', '3월', '4월', '5월', '6월',
        '7월', '8월', '9월', '10월', '11월', '12월'
    ];

    const isToday = () => {
        const now = new Date();
        return currentYear === now.getFullYear() &&
               currentMonth === now.getMonth() + 1;
    };

    return (
        <div className="bg-white border-b border-stone-200 sticky top-0 z-10">
            <div className="max-w-4xl mx-auto px-6 py-3">
                <div className="flex items-center justify-between">
                    {/* Navigation Buttons */}
                    <button
                        onClick={previousMonth}
                        className="p-1.5 hover:bg-[#f5f1ea] rounded-lg transition-colors"
                        aria-label="이전 달"
                    >
                        <ChevronLeft className="text-[#4a7c59]" strokeWidth={2.5} />
                    </button>

                    {/* Current Month Label */}
                    <div className="text-center">
                        <h1 className="text-xl font-bold font-headline-kr text-[#4a7c59]">
                            {currentYear}년 {monthNames[currentMonth - 1]}
                        </h1>
                    </div>

                    <button
                        onClick={nextMonth}
                        className="p-1.5 hover:bg-[#f5f1ea] rounded-lg transition-colors"
                        aria-label="다음 달"
                    >
                        <ChevronRight className="text-[#4a7c59]" strokeWidth={2.5} />
                    </button>
                </div>

                {/* Today Button */}
                {!isToday() && (
                    <div className="text-center mt-1">
                        <button
                            onClick={goToToday}
                            className="text-xs text-[#4a7c59] hover:underline font-medium px-3 py-1"
                        >
                            오늘
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CalendarHeader;
