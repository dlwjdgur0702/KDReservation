const UserDefaultCard = ({
    children,
    bgColor="bg-white",
    borderColor="",
    textColor="text-black"
}) => {
    return (
        <div className={`md:col-span-4 ${bgColor} ${textColor} rounded-xl p-6 flex flex-col justify-between shadow-lg`}>
            {children}
        </div>
    )
}

export default UserDefaultCard