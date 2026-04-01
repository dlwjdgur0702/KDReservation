const CalendarWeekday = ({ day }) => {
    const isWeekend = day === '일' || day === '토';
    const isSunday = day === '일';

    return (
        <div className={`text-center py-1 font-medium text-xs ${
            isSunday ? 'text-red-500' : isWeekend ? 'text-blue-500' : 'text-stone-500'
        }`}>
            {day}
        </div>
    );
};

export default CalendarWeekday;
