// src/components/users/schedule/SeatSectionCard.jsx
import { formatNumber } from "@/utils/dateUtil";

const SeatSectionCard = ({ section, onSelect }) => {
    if (!section) return null;

    const price = section.price ? formatNumber(section.price) : "---";
    const availableSeats = section.availableSeats ?? "---";

    return (
        <div
            className="flex items-center justify-between p-4 bg-[#f5f1ea] rounded-xl border border-stone-200 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onSelect?.(section)}
        >
            {/* Section Name */}
            <div className="flex-1">
                <h4 className="font-bold text-[#4a7c59] text-lg">
                    {section.name}
                </h4>
                <p className="text-sm text-stone-500">
                    {section.floor}층
                </p>
            </div>

            {/* Price */}
            <div className="text-center px-6">
                <p className="text-2xl font-bold text-[#4a7c59]">
                    ₩{price}
                </p>
                <p className="text-xs text-stone-500">가격</p>
            </div>

            {/* Available Seats */}
            <div className="text-center px-6">
                <p className="text-2xl font-bold text-green-600">
                    {availableSeats}
                </p>
                <p className="text-xs text-stone-500">남은 좌석</p>
            </div>

            {/* Select Icon */}
            <div className="text-[#4a7c59]">
                <span className="material-symbols-outlined text-3xl">chevron_right</span>
            </div>
        </div>
    );
};

export default SeatSectionCard;
