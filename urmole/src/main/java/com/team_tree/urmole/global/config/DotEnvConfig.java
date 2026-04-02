package com.team_tree.urmole.global.config;

import org.springframework.context.annotation.Configuration;

import io.github.cdimascio.dotenv.Dotenv;

@Configuration
public class DotEnvConfig {
    static {
        // .env 파일 경로 명시적 지정 (urmole 모듈 루트)
        Dotenv dotenv = Dotenv.configure()
                        .directory("./urmole")
                        .ignoreIfMissing()
                        .load();

        // env 파일 로드 (ignoreIfMissing은 파일이 없어도 에러 내지 않게 설정)

        // 로드된 변수들을 시스템 속성(system property)으로 등록
        dotenv.entries().forEach(entry -> {
            System.setProperty(entry.getKey(), entry.getValue());
        });
    }
}
