


export const actionController = async (action, setLoading, setError) => {
    try {
        setLoading(true);
        setError(null);
        await action();
    } catch (err) {
        const message =
            err instanceof Error
                ? err.message
                : "알 수 없는 오류가 발생했습니다";
        setError(message);
        console.error("에러 발생:", err);
    } finally {
        setLoading(false);
    }
};