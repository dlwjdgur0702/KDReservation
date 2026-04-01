package com.team_tree.urmole.global.common.filter;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.team_tree.urmole.application.service.auth.TwoFactorAuthService;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.CookieUtil;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.error.exception.CustomCookieException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.log4j.Log4j2;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Log4j2
@Component
@RequiredArgsConstructor
public class JWTCheckFilter extends OncePerRequestFilter {

    private final TwoFactorAuthService twoFactorAuthService;
    
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();

        log.debug("check uri : " + path);

        if (path.startsWith("/api/users/")) {
            return true;
        }

        if (path.startsWith("/api/matches/schedules/") || path.startsWith("/api/seatsections/stadium/")) {
            return true;
        }

        if (path.startsWith("/api/oauth/")) {
            return true;
        }

        if (path.startsWith("/api/admin/auth")) {
            return true;
        }

        return false;
        // return true;
    } // 경로 나중에 더 추가할 것

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        log.debug("---------------------");
        log.debug("JWTCheckFilter");
        log.debug("---------------------");

        try {
            Cookie[] cookies = request.getCookies();

            // 1. 쿠키 확인
            String accessToken = CookieUtil.getCookie("access_token", cookies);

            // 2. 쿠키가 없으면 헤더 확인 (폴백)
            if (accessToken == null) {
                String authHeaderStr = request.getHeader("Authorization");
                if (authHeaderStr != null && authHeaderStr.startsWith("Bearer ")) {
                    accessToken = authHeaderStr.substring(7);
                    log.info("헤더에서 토큰 발견");
                }
            }

            if (accessToken == null) {
                log.warn("토큰 없음, 인증 없이 진행");
                throw new RuntimeException("No access token found");
            }

            log.debug("추출된 토큰 : [ " + accessToken + "]");

            Map<String, Object> claims = JWTUtil.validateToken(accessToken);

            log.debug("JWT claims 내용 : " + claims);

            setAuthentication(claims);

            filterChain.doFilter(request, response); // 성공했을 때 실행
        } catch (CustomCookieException e) {
            throw e;
        } catch (Exception e) {
            log.error("JWT 검증 에러 원인 : " + e.getMessage());

            // 쿠키 삭제 (HttpOnly 쿠키도 백엔드에서 삭제 가능)
            Cookie cookie = new Cookie("access_token", null);
            cookie.setPath("/");
            cookie.setHttpOnly(true);
            cookie.setSecure(true); // HTTPS 사용 시
            cookie.setMaxAge(0);
            response.addCookie(cookie);
            response.sendError(401);
        }
    }

    private void setAuthentication(Map<String, Object> claims) {
        try {
            String email = (String) claims.get("email");
            List<String> roles = (List<String>) claims.get("roles");
            String password = (String) claims.get("password");

            if (password == null) {
                password = "no_password";
            }

            roles.stream().forEach(data -> log.debug(data));
            Users user = new Users(email, password, roles.stream().map(role -> Role.valueOf(role)).toList());

            UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(user,
                    password, user.getAuthorities());

            SecurityContextHolder.getContext().setAuthentication(authenticationToken);
        } catch (Exception e) {
            throw e;
        }
    }
}

