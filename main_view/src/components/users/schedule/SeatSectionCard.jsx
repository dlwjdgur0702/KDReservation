// src/components/users/schedule/SeatSectionCard.jsx
import { formatNumber } from "@/utils/dateUtil";

const SeatSectionCard = ({ section, onSelect }) => {
    if (!section) return null;

    const price = section.price ? formatNumber(section.price) : "---";
    const availableSeats = section.availableSeats ?? "---";

    // Check if seats are low for visual indicator
    const isLowSeats = section.availableSeats !== undefined && section.availableSeats <= 10;

    return (
        <div
            className="group relative flex items-center justify-between p-5 bg-gradient-to-br from-[#f5f1ea] via-[#ebe4d9] to-[#e5dfd5] rounded-2xl border border-stone-300/50 hover:border-[#4a7c59]/30 hover:shadow-xl hover:shadow-[#4a7c59]/10 cursor-pointer overflow-hidden transition-all duration-300 ease-out"
            onClick={() => onSelect?.(section)}
        >
            {/* Section Color Indicator - Left Border */}
            <div
                className="absolute left-0 top-0 bottom-0 w-1.5"
                style={{ backgroundColor: section.color || '#4a7c59' }}
            />

            {/* Subtle decorative overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out pointer-events-none" />

            {/* Section Number */}
            <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-white/60 backdrop-blur-sm shadow-sm mr-4 flex-shrink-0">
                <span className="text-xl font-bold text-[#3d6b4e] tabular-nums">
                    {section.number ?? '--'}
                </span>
            </div>

            {/* Section Name */}
            <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-[#3d6b4e] text-lg tracking-tight group-hover:text-[#4a7c59] transition-colors duration-200">
                    {section.name}
                </h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#4a7c59]/10 text-[#4a7c59] text-xs font-medium">
                        {section.floor}층
                    </span>
                    {isLowSeats && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 text-xs font-medium">
                            매진 임박
                        </span>
                    )}
                </div>
            </div>

            {/* Divider */}
            <div className="w-px h-10 bg-gradient-to-b from-transparent via-stone-300 to-transparent mx-4" />

            {/* Price */}
            <div className="text-center px-5">
                <p className="text-2xl font-semibold text-[#3d6b4e] group-hover:text-[#4a7c59] transition-colors duration-200 tabular-nums">
                    ₩{price}
                </p>
                <p className="text-xs text-stone-500 mt-0.5 font-medium">가격</p>
            </div>

            {/* Divider */}
            <div className="w-px h-10 bg-gradient-to-b from-transparent via-stone-300 to-transparent mx-4" />

            {/* Available Seats */}
            <div className="text-center px-5">
                <p className={`text-2xl font-semibold tabular-nums transition-colors duration-200 ${
                    isLowSeats
                        ? 'text-amber-600 group-hover:text-amber-700'
                        : 'text-emerald-600 group-hover:text-emerald-700'
                }`}>
                    {availableSeats}
                </p>
                <p className="text-xs text-stone-500 mt-0.5 font-medium">남은 좌석</p>
            </div>

            {/* Select Icon - Animated SVG */}
            <div className="ml-4 pl-2 flex items-center justify-center w-10 h-10 rounded-full bg-[#4a7c59]/0 group-hover:bg-[#4a7c59]/10 transition-all duration-300">
                <svg
                    className="w-6 h-6 text-[#4a7c59]/60 group-hover:text-[#4a7c59] group-hover:translate-x-0.5 transition-all duration-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path d="M9 18l6-6-6-6" />
                </svg>
            </div>
        </div>
    );
};

export default SeatSectionCard;
