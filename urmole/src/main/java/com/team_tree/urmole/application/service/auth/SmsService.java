package com.team_tree.urmole.application.service.auth;

import org.springframework.stereotype.Service;

import lombok.extern.log4j.Log4j2;

/**
 * SMS 발송 Service
 * TODO: Naver Cloud SNS 연동 필요
 */
@Service
@Log4j2
public class SmsService {

    /**
     * 인증 코드 SMS 발송
     * TODO: Naver Cloud SNS API 연동
     * @param to 수신 전화번호
     * @param code 인증 코드
     */
    public void sendAuthCode(String to, String code) {
        // TODO: Naver Cloud SNS API 연동
        log.info("[SMS 발송 - Mock] to={}, code=***", to);
        log.warn("SMS 발송 기능이 아직 구현되지 않았습니다. Naver Cloud SNS 연동이 필요합니다.");

        // 실제 구현 시:
        // 1. Naver Cloud SNS Client 사용
        // 2. SMS 발송 API 호출
        // 3. 발송 결과 로깅
    }
}
