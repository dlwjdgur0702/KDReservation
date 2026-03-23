/**
 * 날짜 포맷 유틸리티
 */

/**
 * 날짜를 한국어 형식으로 포맷팅 (YYYY년 MM월 DD일)
 * @param {string|Date} dateString - 날짜 문자열 또는 Date 객체
 * @returns {string} 포맷팅된 날짜 문자열
 */
export const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

/**
 * 날짜와 시간을 한국어 형식으로 포맷팅
 * @param {string|Date} dateString - 날짜 문자열 또는 Date 객체
 * @returns {string} 포맷팅된 날짜시간 문자열
 */
export const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";

    return date.toLocaleString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

/**
 * 설립일 포맷팅 (날짜 없을 시 "설립일 미상")
 * @param {string|Date} dateString - 날짜 문자열 또는 Date 객체
 * @returns {string} 포맷팅된 날짜 문자열
 */
export const formatEstablishedDate = (dateString) => {
    if (!dateString) return "설립일 미상";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "설립일 미상";

    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
};

/**
 * 숫자를 한국어 형식으로 포맷팅 (천 단위 구분)
 * @param {number} num - 포맷팅할 숫자
 * @returns {string} 포맷팅된 숫자 문자열
 */
export const formatNumber = (num) => {
    if (num === null || num === undefined) return "0";
    return Number(num).toLocaleString("ko-KR");
};
