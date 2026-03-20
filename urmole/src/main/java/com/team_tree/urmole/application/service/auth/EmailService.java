package com.team_tree.urmole.application.service.auth;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

/**
 * 이메일 발송 Service
 */
@Service
@Log4j2
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.auth.code.ttl:300}")
    private long codeTtlSeconds;

    /**
     * 인증 코드 이메일 발송
     * @param to 수신 이메일
     * @param code 인증 코드
     */
    public void sendAuthCode(String to, String code) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject("[KDReservation] 관리자 로그인 인증 코드");

            long ttlMinutes = codeTtlSeconds / 60;
            String text = String.format(
                "관리자 로그인을 위한 인증 코드입니다.\n\n" +
                "인증 코드: %s\n" +
                "유효 시간: %d분\n\n" +
                "본인이 요청하지 않은 경우 이 이메일을 무시하세요.",
                code, ttlMinutes
            );
            message.setText(text);

            mailSender.send(message);
            log.info("인증 코드 이메일 발송 성공: to={}, code=***", to);
        } catch (Exception e) {
            log.error("인증 코드 이메일 발송 실패: to={}", to, e);
            throw new RuntimeException("이메일 발송에 실패했습니다.", e);
        }
    }
}
