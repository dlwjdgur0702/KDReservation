const useFormatDate = () => {
    // 날짜 포맷팅
    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString("ko-KR", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    // 숫자 포맷팅
    const formatNumber = (num) => {
        if (!num) return "0";
        return num.toLocaleString("ko-KR");
    };

    return { formatDate, formatNumber };
};

export default useFormatDate;
