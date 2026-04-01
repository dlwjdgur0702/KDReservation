import { useCalendarStore } from '@/store/calendar';
import CalendarWeekday from './CalendarWeekday';
import CalendarDay from './CalendarDay';

const CalendarGrid = () => {
    const { currentYear, currentMonth } = useCalendarStore();

    // 달력 계산 로직
    const getCalendarDays = () => {
        const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1);
        const lastDayOfMonth = new Date(currentYear, currentMonth, 0);

        const firstDayOfWeek = firstDayOfMonth.getDay(); // 0 (일) ~ 6 (토)
        const daysInMonth = lastDayOfMonth.getDate();

        const days = [];

        // 빈 셀 (이전 달)
        for (let i = 0; i < firstDayOfWeek; i++) {
            days.push(null);
        }

        // 날짜 셀
        for (let day = 1; day <= daysInMonth; day++) {
            days.push(day);
        }

        return days;
    };

    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const days = getCalendarDays();

    return (
        <div className="max-w-4xl mx-auto px-6 py-4">
            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 mb-1">
                {weekdays.map((day, index) => (
                    <CalendarWeekday key={index} day={day} />
                ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-1">
                {days.map((day, index) => (
                    <CalendarDay
                        key={index}
                        day={day}
                        year={currentYear}
                        month={currentMonth}
                    />
                ))}
            </div>
        </div>
    );
};

export default CalendarGrid;
