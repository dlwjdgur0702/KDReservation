package com.team_tree.urmole.infrastructure.persistence.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.siot.IamportRestClient.IamportClient;

@Configuration
public class IamportConfig {

    @Value("${PORTONE_API_KEY}")
    private String apiKey;

    @Value("${PORTONE_API_SECRET}")
    private String apiSecret;

    @Bean
    public IamportClient iamportClient() {
        
        System.out.println("PortOne Key :" + apiKey);
        return new IamportClient(apiKey, apiSecret);
    }

}
