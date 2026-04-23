export const requestIdentifyVerication = async () => {

    try {
        const storeId = import.meta.env.VITE_PORTONE_STORE_ID;
        const channelKey = import.meta.env.VITE_PORTONE_CHANNEL_KEY;

        if (!storeId || !channelKey) {
            alert("인증 설정(Store ID/Channel Key)이 누락되었습니다.");
            return;
        }

        const response = await window.PortOne.requestIdentityVerification({
            storeId: storeId,
            channelKey: channelKey,
            identityVerificationId: `verification-${Date.now()}`,
        });

        return response
    } catch (e) {
        throw e.response.data
    }
}