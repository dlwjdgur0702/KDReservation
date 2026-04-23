package com.team_tree.urmole.global.handler.logout;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.LogoutSuccessHandler;
import org.springframework.stereotype.Component;

import com.team_tree.urmole.global.common.util.NetworkUtil;
import com.team_tree.urmole.infrastructure.redis.repository.RedisRepository;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseCookie;

@Log4j2
@Component
public class LogoutSuccessCustomHandler implements LogoutSuccessHandler {
    
    private static final String ACCESS_TOKEN_COOKIE = "access_token";
    private static final String REFRESH_TOKEN_ID_COOKIE = "refresh_token_id";
    private static final String REFRESH_TOKEN_PREFIX = "auth:refresh:";

    @Value("${com.team_tree.base.url}")
    private String baseUrl;


    @Value("${app.cookie.secure}")
    private boolean secure;

    @Autowired
    private RedisRepository redisRepository;

    @Override
    public void onLogoutSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
            throws IOException {

        log.info("Logout success handler called");

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                String cookieName = cookie.getName();

                // access_token 쿠키 삭제
                if (ACCESS_TOKEN_COOKIE.equals(cookieName)) {
                    deleteCookie(response, ACCESS_TOKEN_COOKIE);
                    log.info("Access token cookie deleted");
                }

                // refresh_token_id 쿠키 삭제 및 Redis에서 리프레시 토큰 삭제
                if (REFRESH_TOKEN_ID_COOKIE.equals(cookieName)) {
                    String refreshTokenId = cookie.getValue();

                    // 쿠키 삭제
                    deleteCookie(response, REFRESH_TOKEN_ID_COOKIE);
                    log.info("Refresh token ID cookie deleted: {}", refreshTokenId);

                    // Redis에서 리프레시 토큰 삭제
                    if (refreshTokenId != null && !refreshTokenId.isEmpty()) {
                        String redisKey = REFRESH_TOKEN_PREFIX + refreshTokenId;
                        redisRepository.delete(redisKey);
                        log.info("Refresh token deleted from Redis: {}", redisKey);
                    }
                }
            }
        }

        // 로그아웃 성공 응답
        response.setContentType("application/json; charset=UTF-8");
        response.setStatus(HttpServletResponse.SC_OK);
        response.getWriter().write("{\"message\":\"로그아웃 되었습니다.\"}");
    }

    /**
     * 쿠키를 삭제하는 헬퍼 메서드
     * @param response HttpServletResponse
     * @param cookieName 삭제할 쿠키 이름
     */
    private void deleteCookie(HttpServletResponse response, String cookieName) {
        ResponseCookie cookie = ResponseCookie.from(cookieName, "")
                .path("/")
                .httpOnly(true)
                .secure(secure)
                .domain(NetworkUtil.extractDomain(baseUrl))
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader("Set-Cookie", cookie.toString());
    }
}
