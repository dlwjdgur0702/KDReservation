import { useState } from "react";

function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function DatePicker({ value, onChange }) {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(value || today);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const selectDate = (day) => {
    const selected = new Date(year, month, day);
    onChange?.(selected);
  };

  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(<div key={"empty-" + i}></div>);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const isSelected =
      value &&
      value.getFullYear() === year &&
      value.getMonth() === month &&
      value.getDate() === day;

    days.push(
      <button
        key={day}
        onClick={() => selectDate(day)}
        className={`h-10 w-10 rounded-lg flex items-center justify-center text-sm
        ${isSelected ? "bg-blue-500 text-white" : "hover:bg-gray-100"}`}
      >
        {day}
      </button>
    );
  }

  return (
    <div className="w-72 p-4 bg-white rounded-xl shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="px-2 py-1 rounded hover:bg-gray-100"
        >
          ◀
        </button>

        <div className="font-semibold">
          {year}년 {month + 1}월
        </div>

        <button
          onClick={nextMonth}
          className="px-2 py-1 rounded hover:bg-gray-100"
        >
          ▶
        </button>
      </div>

      {/* Week */}
      <div className="grid grid-cols-7 text-center text-sm text-gray-500 mb-2">
        <div>일</div>
        <div>월</div>
        <div>화</div>
        <div>수</div>
        <div>목</div>
        <div>금</div>
        <div>토</div>
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1 text-center">{days}</div>
    </div>
  );
}