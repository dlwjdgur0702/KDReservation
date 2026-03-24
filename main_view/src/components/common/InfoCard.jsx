const InfoCard = ({ title, value }) => (
  <div className="bg-[#D1E2D1] p-8 rounded-[2rem] flex flex-col items-center border border-[#B8CBB8] shadow-sm transition-transform hover:scale-105">
    <div className="w-6 h-6 bg-[#7CB37C] rounded-full mb-4 shadow-inner"></div>
    <span className="text-xs text-gray-600 mb-2 font-bold uppercase tracking-wider">{title}</span>
    <span className="font-extrabold text-gray-800 text-base">{value}</span>
  </div>
);

export default InfoCard;