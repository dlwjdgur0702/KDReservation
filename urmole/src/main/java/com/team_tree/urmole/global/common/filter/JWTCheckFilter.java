package com.team_tree.urmole.global.common.filter;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.team_tree.urmole.application.service.auth.TwoFactorAuthService;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.CookieUtil;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.common.util.NetworkUtil;
import com.team_tree.urmole.global.error.code.impl.JwtErrorCode;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.global.error.exception.CustomJWTException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Component
public class JWTCheckFilter extends OncePerRequestFilter {

    @Value("${app.cookie.secure}")
    private boolean secure;

    @Value("${com.team_tree.base.url}")
    private String baseUrl;


    @Autowired
    @Lazy
    private TwoFactorAuthService twoFactorAuthService;
    
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();

        log.debug("check uri : " + path);

        if (path.startsWith("/api/auth/verify/")) {
            return true;
        }

        if (path.startsWith("/api/users/")) {
            // /api/users/me는 인증 필요
            if (path.equals("/api/users/me")) {
                return false;  // 필터 적용
            }
            return true;  // 나머지는 필터 건너뜀
        }

        if (path.startsWith("/api/images/")) {
            return true;
        }

        // Skip JWT filter for public seat section endpoints (read-only)
        if (path.startsWith("/api/seatsections/stadium/")) {
            return true;
        }

        if (path.startsWith("/api/oauth/")) {
            return true;
        }

        if (path.startsWith("/api/admin/auth")) {
            return true;
        }

        if (path.startsWith("/api/matches/schedules/by-month") || path.startsWith("/api/matches/schedules/upcoming-days") || path.startsWith("/api/matches/schedules/detail-schedule")) {
            return true;
        }

        if (path.startsWith("/api/tickets/qr/verify")) return true;

        // 마이페이지 예약 내역은 인증 필요 (필터 적용)
        if (path.startsWith("/api/reservations/my")) {
            return false;
        }

        return false;
        // return true;
    } // 경로 나중에 더 추가할 것

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        log.debug("---------------------");
        log.debug("JWTCheckFilter 실행");
        log.debug("---------------------");

        try {
            Cookie[] cookies = request.getCookies();

            // 1. Access Token 추출
            String accessToken = CookieUtil.getCookie("access_token", cookies);

            // 2. 헤더에서도 확인 (폴백)
            if (accessToken == null) {
                String authHeaderStr = request.getHeader("Authorization");
                if (authHeaderStr != null && authHeaderStr.startsWith("Bearer ")) {
                    accessToken = authHeaderStr.substring(7);
                    log.info("헤더에서 토큰 발견");
                }
            }

            log.debug("추출된 토큰: [ {} ]", accessToken);

            // 3. Access Token 검증 시도
            Map<String, Object> claims;
            try {
                claims = JWTUtil.validateToken(accessToken);
                log.debug("JWT claims 내용: {}", claims);

                // 유효함: 인증 설정 후 계속
                setAuthentication(claims);
                filterChain.doFilter(request, response);
                return;

            } catch (CustomJWTException e) {
                // 만료된 토큰인 경우만 자동 갱신 시도
                if (e.getErrorCode() == JwtErrorCode.EXPIRED_TOKEN) {
                    log.info("Access Token 만료, Refresh Token으로 갱신 시도");
                } 
            }

            // 4. Refresh Token으로 갱신
            String refreshTokenId = CookieUtil.getCookie("refresh_token_id", cookies);

            if (refreshTokenId == null) {
                log.warn("refresh_token_id 없음, 401 반환");
                deleteAllAuthCookies(response);
                response.sendError(401);
                return;
            }

            // 5. 갱신 처리
            ResponseEntity<?> refreshResponse = twoFactorAuthService.refreshAccessToken(refreshTokenId);

            // 6. 새 토큰을 쿠키에 설정
            HttpHeaders headers = refreshResponse.getHeaders();
            if (headers != null && headers.containsKey("Set-Cookie")) {
                List<String> setCookieHeaders = headers.get("Set-Cookie");
                if (setCookieHeaders == null)  {
                    log.warn("쿠키에 refresh_token 없음, 401 반환");
                    deleteAllAuthCookies(response);
                    response.sendError(401);
                    return;
                }
                setCookieHeaders.forEach(cookie -> {
                    response.addHeader("Set-Cookie", cookie);
                });
                log.info("새 토큰을 쿠키에 설정");
            }

            // 7. 새 토큰으로 인증 설정
            @SuppressWarnings("unchecked")
            Map<String, Object> newClaims = (Map<String, Object>) refreshResponse.getBody();
            if (newClaims == null || !newClaims.containsKey("email") || !newClaims.containsKey("roles")) {
                log.error("Refresh token response missing required claims");
                deleteAllAuthCookies(response);
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
                return;
            }
            setAuthentication(newClaims);
            log.info("새 토큰으로 인증 설정 완료");

            // 8. 요청 계속 처리
            filterChain.doFilter(request, response);

        } catch (BusinessException e) {
            log.error("Refresh Token 실패: {}", e.getMessage());
            deleteAllAuthCookies(response);
            response.sendError(401);
        } catch (RuntimeException e) {
            log.error("JWT 필터 에러: {}", e.getMessage(), e);
            deleteAllAuthCookies(response);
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

    /**
     * 모든 인증 쿠키 삭제
     */
    private void deleteAllAuthCookies(HttpServletResponse response) {
        // access_token 삭제
        ResponseCookie accessCookie = ResponseCookie.from("access_token", "")
                .path("/")
                .httpOnly(true)
                .secure(secure)
                .domain(NetworkUtil.extractDomain(baseUrl))
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader("Set-Cookie", accessCookie.toString());

        // refresh_token_id 삭제
        ResponseCookie refreshCookie = ResponseCookie.from("refresh_token_id", "")
                .path("/")
                .httpOnly(true)
                .secure(secure)
                .domain(NetworkUtil.extractDomain(baseUrl))
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader("Set-Cookie", refreshCookie.toString());
    }
}

