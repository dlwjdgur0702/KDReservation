package com.team_tree.urmole.infrastructure.external.notification.email;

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

    /**
     * Magic Link 이메일 발송
     * @param to 수신 이메일
     * @param magicLinkUrl Magic Link 전체 URL (토큰 포함)
     */
    public void sendMagicLink(String to, String magicLinkUrl) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject("[KDReservation] 관리자 로그인 - 이메일로 로그인");

            long ttlMinutes = codeTtlSeconds / 60;
            String text = String.format(
                "아래 버튼을 클릭하면 자동으로 로그인됩니다.\n\n" +
                "로그인 링크: %s\n\n" +
                "유효 시간: %d분\n\n" +
                "본인이 요청하지 않은 경우 이 이메일을 무시하세요.",
                magicLinkUrl, ttlMinutes
            );
            message.setText(text);

            mailSender.send(message);
            log.info("Magic Link 이메일 발송 성공: to={}", to);
        } catch (Exception e) {
            log.error("Magic Link 이메일 발송 실패: to={}", to, e);
            throw new RuntimeException("이메일 발송에 실패했습니다.", e);
        }
    };

    //관리자용 안내 이메일 발송
    public void sendGeneralEmail(String to, String subject, String content) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail); //@value로 가져온 설정값
            message.setTo(to);
            message.setSubject("[HIT3]" + subject);
            message.setText(content);

            mailSender.send(message);
            log.info("관리자 안내 메일 발송 성공: to={}, subject ={}", to, subject);
        } catch (Exception e) {
            log.error("메일 발송 실패 : to= {}", to, e);
            throw new RuntimeException("이메일 발송 중 서버 오류가 발생했습니다.");
        }

    };
    //비밀번호 재설정 전용 메일
    public void sendResetPasswordLink(String to, String resetLink) {
        try{
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject("[HIT3] 비밀번호 재설정 안내");

            long ttlMinutes = codeTtlSeconds / 60;
            String text = String.format(
                "비밀번호를 재설정하려면 아래 링크를 클릭하세요.\n\n" +
                "재설정 링크: %s\n\n" +
                "유효 시간: %d분\n\n" +
                "본인이 요청하지 않은 경우 이 이메일을 무시하세요.",
                resetLink, ttlMinutes);
                message.setText(text);

                mailSender.send(message);
                log.info("비밀번호 재설정 이메일 발송 성공 : to = {}", to);
        } catch (Exception e) {
            log.error("비밀번호 재설정 이메일 발송 실패 : to = {}", to, e);
            throw new RuntimeException("이메일 발송에 실패했습니다.", e);
        }
    }
}
