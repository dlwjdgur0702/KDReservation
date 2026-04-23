import api from './axios.js';

//관리자용 회원 목록 조회
export const getUserList = async (searchParams) => {
    try {
        const res = await api.get("users/admin/list", {
            params : searchParams //객체로 넘기기
        });
        return res.data;
    } catch (error) {
        console.error("목록 조회 실패 : ", error);
        throw error;
    }
};


//회원 상세 조회
export const getUserDetail = async (id) => {
    try {
        const res = await api.get(`users/admin/${id}`)
        return res.data;
    } catch (error) {
        console.error("상세 조회 실패 : ", error);
        throw error;
    }
};

//특정 회원 메일 송부
export const sendGeneralEmail = async (emailData) => {
    const res = await api.post("users/admin/send-email", emailData);
    return res.data;
}
 
// 폰 넘버 본인 인증
export const verifyPhoneNumber = async (impUid) => {
    try {
        const res = await api.get(`/users/verify/${impUid}`);
        return res.data
    } catch (e) {
        throw e.response.data
    }
}