package com.team_tree.urmole.infrastructure.persistence.config;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import java.util.Base64;

@Configuration
@Getter
public class TossConfig {
    @Value("${TOSS_SECRET_KEY}")
    private String secretKey;

    public String getEncodedSecretKey() {
        String auth = secretKey + ":";
        return Base64.getEncoder().encodeToString(auth.getBytes());
    }
}
