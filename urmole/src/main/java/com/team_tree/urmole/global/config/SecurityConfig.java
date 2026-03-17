package com.team_tree.urmole.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.Customizer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@EnableWebSecurity
@Configuration
public class SecurityConfig { //260303

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        
        http
            .cors(Customizer.withDefaults())
            .csrf((csrf) -> csrf.disable())
            // .authorizeHttpRequests((authorizeHttpRequests) -> authorizeHttpRequests
            //     .requestMatchers("/api/auth/**").permitAll() //로그인, 회원가입
            //     .requestMatchers("/**").permitAll())
            .formLogin((formLogin) -> formLogin
                        .loginPage("/users/login")
                        .successHandler(null)
                        .defaultSuccessUrl("/"))

                // .logout((logout) -> logout
                //         .logoutUrl("/users/logout")
                //         .logoutSuccessUrl("/")
                //         .invalidateHttpSession(true))
        ;
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
            return new BCryptPasswordEncoder(); //비밀번호 암호화
    }
    
    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration)
    throws Exception{
        return authenticationConfiguration.getAuthenticationManager();
        //id만 갖고 DB에서 갖고 있는 id와 password를 비교해서 확인
    }
    
}
