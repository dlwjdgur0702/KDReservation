import Icons from "./Icons";

const SectionCard = ({ icon, title, badge, children }) => {
    const IconComponent = Icons[icon];

    return (
        <div className="bg-dark-surface/50 backdrop-blur-sm border border-dark-border/50 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-border/50 bg-gradient-to-r from-primary/10 to-transparent">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/20 text-primary">
                        <IconComponent />
                    </div>
                    <h2 className="text-lg font-semibold text-white">{title}</h2>
                    {badge && (
                        <span className="text-sm text-gray-400 ml-2">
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
