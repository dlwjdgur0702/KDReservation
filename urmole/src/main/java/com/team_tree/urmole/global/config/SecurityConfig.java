package com.team_tree.urmole.global.config;

import java.util.Arrays;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.team_tree.urmole.global.common.filter.JWTCheckFilter;
import com.team_tree.urmole.global.handler.login.LoginFailHandler;
import com.team_tree.urmole.global.handler.login.LoginSuccessHandler;
import com.team_tree.urmole.global.handler.logout.LogoutSuccessCustomHandler;

import org.springframework.beans.factory.annotation.Value;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Configuration
@Log4j2
@RequiredArgsConstructor
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig { // 260303

    private final LoginSuccessHandler loginSuccessHandler;
    private final LoginFailHandler loginFailHandler;
    private final LogoutSuccessCustomHandler logoutSuccessCustomHandler;
    private final JWTCheckFilter jwtCheckFilter;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Bean
    protected SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        log.info("security config...");

        return http
                .cors(httpSecurityCorsConfigurer -> {
                    httpSecurityCorsConfigurer.configurationSource(corsConfigurationSource());
                })

                .csrf((csrf) -> csrf.disable())
                .sessionManagement(conf -> conf.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests((authorizeHttpRequests) -> authorizeHttpRequests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/**").permitAll())
                .formLogin(formLogin -> formLogin
                        .loginPage("/api/users/login")
                        .usernameParameter("email")
                        .successHandler(loginSuccessHandler)
                        .failureHandler(loginFailHandler))
                .logout(conf -> conf
                        .logoutUrl("/api/users/logout")
                        .logoutSuccessHandler(logoutSuccessCustomHandler))
                .addFilterBefore(jwtCheckFilter, UsernamePasswordAuthenticationFilter.class)
                // JWT 체크 필터
                .build();
    }

    @Bean
    protected PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(); // 비밀번호 암호화
    }

    @Bean
    protected AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration)
            throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
        // id만 갖고 DB에서 갖고 있는 id와 password를 비교해서 확인
    }

    @Bean
    protected CorsConfigurationSource corsConfigurationSource() { // cors 보안정책 설정
        CorsConfiguration config = new CorsConfiguration();

        // config.setAllowedOriginPatterns(Arrays.asList("http://localhost:5173")); // 전부 다 허용, 나중에 개발 후 수정
        config.setAllowedOriginPatterns(Arrays.asList(frontendUrl));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList("Authorization", "Cache-Control", "Content-Type"));

        config.setAllowCredentials(true); // true로 해야 로그인 정보를 주고받음

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource(); // 연결 통로 작성
        source.registerCorsConfiguration("/**", config); // 모든 경로에 정책 허용

        return source;
    }
}
