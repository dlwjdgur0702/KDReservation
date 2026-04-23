import api from "@/apis/axios";
import { requestIdentifyVerication } from "@/apis/portone";

export interface IdentityInfo {
    name: string,
    phone: string
}

export interface IdentityError {
    code: string,
    message: string
}

export class IdentityService {
    async verify() {
        const response = await requestIdentifyVerication()

        if (response.code != null) {
            alert(`인증 실패: ${response.message}`);
            return;
        }

        const vId = response.identityVerificationId;

        try {
            const res = await api.get(`/auth/verify/${vId}`);
            return res.data;
        } catch (e) {
            return e;
        }
    }
}