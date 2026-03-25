const UserDefaultCard = ({
    children,
    bgColor="bg-white",
    borderColor="border-stone-200",
    textColor="text-black"
}) => {
    return (
        <div className={`md:col-span-4 ${bgColor} ${textColor} rounded-xl p-6 flex flex-col justify-between border ${borderColor} shadow-md`}>
            {children}
        </div>
    )
}

export default UserDefaultCard