package com.team_tree.urmole.infrastructure.persistence.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class IamportConfig {

    @Value("${PORTONE_V2_SECRET:}")
    private String v2Secret;

    // V2 시크릿 키를 별도의 Bean으로 등록하여 서비스에서 주입받아 사용
    @Bean(name = "portoneV2Secret")
    public String portoneV2Secret() {
        return v2Secret.trim();
    }
}
