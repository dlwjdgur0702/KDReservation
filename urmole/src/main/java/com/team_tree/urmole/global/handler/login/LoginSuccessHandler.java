package com.team_tree.urmole.global.handler.login;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.JWTUtil;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.log4j.Log4j2;
import com.google.gson.Gson;

@Log4j2
public class LoginSuccessHandler implements AuthenticationSuccessHandler {
    @Value("${app.team_tree.time.token.access}")
    private int accessTokenExpiration;

    @Value("${app.team_tree.time.token.refresh}")
    private int refreshTokenExpiration;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        log.info("Login success!!!");

        Users users  = (Users) authentication.getPrincipal();
        String accessToken = JWTUtil.generateToken(users.getClaims(), accessTokenExpiration); //10분
        String refreshToken = JWTUtil.generateToken(users.getClaims(), refreshTokenExpiration);

        Map<String, Object> claims = users.getClaims();
        claims.put("accessToken", accessToken);
        claims.put("refreshToken", refreshToken);

        Gson gson = new Gson();
        String json = gson.toJson(claims);

        response.setContentType("application/json; charset=UTF-8");
                
        PrintWriter printWriter = response.getWriter();
        printWriter.print(json);
        printWriter.close();
    }

}
