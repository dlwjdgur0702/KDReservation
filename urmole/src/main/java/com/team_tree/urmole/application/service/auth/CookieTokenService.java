package com.team_tree.urmole.application.service.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

import com.team_tree.urmole.global.common.util.NetworkUtil;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class CookieTokenService {
    @Value("${app.cookie.secure}")
    private boolean secure;

    @Value("${app.team_tree.time.token.access}")
    private int accessTokenExpiredIn;

    @Value("${app.team_tree.time.token.refresh}")
    private int refreshTokenExpiresIn;

    @Value("${app.cookie.access.token.var}")
    private String accessTokenKey;

    @Value("${app.cookie.refresh.token.var}")
    private String refreshTokenIdKey;

    @Value("${com.team_tree.base.url}")
    private String baseUrl;

    public HttpHeaders deleteJWTCookies() {
        // 쿠키 생성
        HttpHeaders headers = new HttpHeaders();

        // AccessToken 쿠키
        ResponseCookie accessCookie = ResponseCookie.from(accessTokenKey, "")
                .httpOnly(true)
                .secure(secure)
                .domain(NetworkUtil.extractDomain(baseUrl))
                .sameSite("Lax")
                .path("/")
                .maxAge(0) // 초 단위
                .build();
        headers.add(HttpHeaders.SET_COOKIE, accessCookie.toString());

        // RefreshTokenId 쿠키 (실제 토큰이 아닌 ID만 저장)
        ResponseCookie refreshCookie = ResponseCookie.from(refreshTokenIdKey, "")
                .httpOnly(true)
                .secure(secure)
                .domain(NetworkUtil.extractDomain(baseUrl))
                .sameSite("Lax")
                .path("/")
                .maxAge(0) // 초 단위
                .build();
        headers.add(HttpHeaders.SET_COOKIE, refreshCookie.toString());

        return headers;
    }
    
}
