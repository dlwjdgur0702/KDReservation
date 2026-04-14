package com.team_tree.urmole.infrastructure.persistence.config;

import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import java.util.Base64;

@Configuration
@Getter
@Slf4j
public class TossConfig {
    @Value("${TOSS_SECRET_KEY}")
    private String secretKey;

    public String getEncodedSecretKey() {
        if (secretKey == null || secretKey.isEmpty() || secretKey.startsWith("${")) {
            log.error("토스 시크릿 키가 설정되지 않았습니다! .env 또는 환경 변수를 확인하세요.");
        }
        String auth = secretKey + ":";
        return Base64.getEncoder().encodeToString(auth.getBytes());
    }
}
