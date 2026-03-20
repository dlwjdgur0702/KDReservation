package com.team_tree.urmole.global.common.filter;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import java.util.Map;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.google.gson.Gson;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.JWTUtil;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.log4j.Log4j2;

@Log4j2
public class JWTCheckFilter extends OncePerRequestFilter{

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();

        log.debug("check uri : " + path);

        return path.startsWith("/api/users/"); 
    } //경로 나중에 더 추가할 것

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, 
        FilterChain filterChain) throws ServletException, IOException{

            log.debug("---------------------");
            log.debug("JWTCheckFilter");
            log.debug("---------------------");

            // Authorization 헤더 또는 쿠키에서 토큰 추출
            String accessToken = null;

            // 1. Authorization 헤더 확인
            String authHeaderStr = request.getHeader("Authorization");
            if (authHeaderStr != null && authHeaderStr.startsWith("Bearer ")) {
                accessToken = authHeaderStr.substring(7);
                log.debug("토큰 출처: Authorization Header");
            }

            // 2. 헤더에 없으면 쿠키 확인
            if (accessToken == null) {
                Cookie[] cookies = request.getCookies();
                if (cookies != null) {
                    for (Cookie cookie : cookies) {
                        if ("token".equals(cookie.getName())) {
                            accessToken = cookie.getValue();
                            log.debug("토큰 출처: Cookie");
                            break;
                        }
                    }
                }
            }

            log.debug("추출된 토큰 : [ " + accessToken + "]");

            if (accessToken == null) {
                log.error("토큰을 찾을 수 없습니다");
                Gson gson = new Gson();
                String msg = gson.toJson(Map.of("error", "ERROR_TOKEN_NOT_FOUND"));
                response.setContentType("application/json");
                try (PrintWriter printWriter = response.getWriter()) {
                    printWriter.println(msg);
                }
                return;
            }

            try {

                Map<String, Object> claims = JWTUtil.validateToken(accessToken);

                log.debug("JWT claims 내용 : " + claims);

                String email = (String) claims.get("email");
                List<String> roles = (List<String>) claims.get("roles");
                String password = (String) claims.get("password");
                if (password == null) {
                    password = "no_password";
                }
                

                roles.stream().forEach(data -> log.debug(data));
                Users user = new Users(email, password, roles.stream().map(role -> Role.valueOf(role)).toList());

                log.info("---------------");
                log.info(user);
                log.info("---------------");    

                UsernamePasswordAuthenticationToken authenticationToken = 
                new UsernamePasswordAuthenticationToken(user, password, user.getAuthorities());

                SecurityContextHolder.getContext().setAuthentication(authenticationToken);

                filterChain.doFilter(request, response); //성공했을 때 실행
            }catch (ServletException | IOException e) {
                log.error("JWT Check error...");
                log.error("JWT 검증 에러 원인 : " + e.getMessage());

                Gson gson = new Gson();
                String msg = gson.toJson(Map.of("error", "ERROR_ACCESS_TOKEN"));

                response.setContentType("application/json");
                try (PrintWriter printWriter = response.getWriter()) {
                    printWriter.println(msg);
                }
            }

    }
}