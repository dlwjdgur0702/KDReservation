package com.team_tree.urmole.global.handler.login;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.gson.Gson;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.common.util.NetworkUtil;
import com.team_tree.urmole.global.error.code.impl.JwtErrorCode;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.redis.repository.RedisRepository;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseCookie;

@Log4j2
@Component
@RequiredArgsConstructor
public class LoginSuccessHandler implements AuthenticationSuccessHandler {
    @Value("${app.team_tree.time.token.access}")
    private int accessTokenExpiration;

    @Value("${app.team_tree.time.token.refresh}")
    private int refreshTokenExpiration;

    @Value("${app.team_tree.time.token.refresh.rediskey}")
    private String redisKey;

    @Value("${app.cookie.access.token.var}")
    private String accessTokenKey;

    @Value("${app.cookie.refresh.token.var}")
    private String refreshTokenIdKey;

    @Value("${app.cookie.secure}")
    private boolean isSecure;

    @Value("${com.team_tree.base.url}")
    private String baseUrl;
    
    private final RedisRepository redisRepository;
    
    private final ObjectMapper objectMapper;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        log.info("Login success!!!");

        Users users = (Users) authentication.getPrincipal();
        Map<String, Object> claims = users.getClaims();
        // claims로 토큰 생성
        String accessToken = JWTUtil.generateToken(users.getClaims(), accessTokenExpiration); // 10분
        String refreshToken = JWTUtil.generateToken(users.getClaims(), refreshTokenExpiration);

        // redis 저장소에 토큰 저장
        String refreshTokenId = UUID.randomUUID().toString();
        String refreshKey = redisKey + refreshTokenId;

        try {
            String refreshTokenValue = objectMapper.writeValueAsString(new RefreshTokenInfo(users.getEmail(), refreshToken));
            redisRepository.save(refreshKey, refreshTokenValue, refreshTokenExpiration);
            Gson gson = new Gson();
            String json = gson.toJson(claims);

            // 쿠키 설정 (SameSite=Lax로 설정)
            ResponseCookie accessCookie = ResponseCookie.from(accessTokenKey, accessToken)
                    .httpOnly(true)
                    .secure(isSecure)
                    .path("/")
                    .domain(NetworkUtil.extractDomain(baseUrl))
                    .maxAge(accessTokenExpiration)
                    .sameSite("Lax")
                    .build();

            ResponseCookie refreshCookie = ResponseCookie.from(refreshTokenIdKey, refreshTokenId)
                    .httpOnly(true)
                    .secure(isSecure)
                    .path("/")
                    .domain(NetworkUtil.extractDomain(baseUrl))
                    .maxAge(refreshTokenExpiration)
                    .sameSite("Lax")
                    .build();

            response.addHeader("Set-Cookie", accessCookie.toString());
            response.addHeader("Set-Cookie", refreshCookie.toString());

            response.setContentType("application/json; charset=UTF-8");

            try (PrintWriter printWriter = response.getWriter()) {
                printWriter.print(json);
            }
        } catch (Exception e) {
            e.printStackTrace();
            throw new GlobalRuntimeException(JwtErrorCode.MELFORMED_TOKEN);
        }

    }

    private record RefreshTokenInfo(
            String email,
            String refreshToken) {
    }

}
