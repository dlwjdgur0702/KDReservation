package com.team_tree.urmole.global.config;

import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ModelMapperConfig {
    @Bean
    public ModelMapper modelMapper(){
        ModelMapper result = new ModelMapper();
        result.getConfiguration()
            // 필드 침입 금지
            .setFieldMatchingEnabled(false)
            // getter/setter 기반 매핑만 허용
            .setFieldAccessLevel(org.modelmapper.config.Configuration.AccessLevel.PUBLIC)
            // 엄격한 매칭, 필드 이름 정확히 맞아야됌.
            .setMatchingStrategy(MatchingStrategies.STRICT)
            // 널 값 패스
            .setSkipNullEnabled(true);
        return result;
    }
}
