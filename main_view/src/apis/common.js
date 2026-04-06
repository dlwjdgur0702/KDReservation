import api from './axios.js';

////////////////////////////////////
///////       이미지           ///////
////////////////////////////////////

/**
 * storedName으로 이미지 URL 반환
 * @param {string} storedName - 저장된 파일명
 * @returns {string} 이미지 URL
 */
export const getImageUrl = (storedName) => {
    return `${api.defaults.baseURL}/images/${storedName}`;
};

/**
 * storedName으로 섬네일 URL 반환
 * @param {string} storedName - 저장된 파일명
 * @returns {string} 섬네일 URL
 */
export const getThumbnailUrl = (storedName) => {
    return `${api.defaults.baseURL}/images/thumbnails/${storedName}`;
};

/**
 * storedName으로 이미지 Blob 가져오기
 * @param {string} storedName - 저장된 파일명
 * @returns {Promise<Blob>} 이미지 Blob
 */
export const getImageBlob = async (storedName) => {
    const res = await api.get(`/images/${storedName}`, {
        responseType: 'blob'
    });
    return res.data;
};

/**
 * Blob을 URL로 변환
 * @param {Blob} blob
 * @returns {string} Object URL
 */
export const blobToUrl = (blob) => {
    return URL.createObjectURL(blob);
};
