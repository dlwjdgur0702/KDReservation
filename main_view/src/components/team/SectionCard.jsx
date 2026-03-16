import Icons from "./Icons";

const SectionCard = ({ icon, title, badge, children }) => {
    const IconComponent = Icons[icon];

    return (
        <div className="bg-dark-surface/60 backdrop-blur-md border border-dark-border/40 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
            <div className="relative px-6 py-4 border-b border-dark-border/40">
                {/* Subtle gradient background */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent"></div>
                <div className="relative flex items-center gap-3">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg"></div>
                        <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-primary/25 to-primary/10 border border-primary/20">
                            <IconComponent className="w-5 h-5 text-primary" />
                        </div>
                    </div>
                    <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
                    {badge && (
                        <span className="text-sm text-gray-400 ml-2 font-medium">
                            ({badge})
                        </span>
                    )}
                </div>
            </div>
            {children}
        </div>
    );
};

export default SectionCard;
