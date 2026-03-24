import Icons from "../../team/Icons"


const MediumHeader = ({icon, title, summary}) => {
    const IconComponent = Icons[icon]
    return (
        <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                <IconComponent />
            </div>
            <div>
                <h1 className="text-3xl font-bold text-white">{title}</h1>
                <p className="text-gray-400 text-sm mt-1">{summary}</p>
            </div>
        </div>
    )
}

export default MediumHeader