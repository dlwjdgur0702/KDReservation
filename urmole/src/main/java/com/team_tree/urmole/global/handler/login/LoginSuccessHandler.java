package com.team_tree.urmole.global.handler.login;

import java.io.IOException;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.interfaces.dto.request.user.UsersLoginDTO;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.log4j.Log4j2;


@Log4j2
public class LoginSuccessHandler implements AuthenticationSuccessHandler {

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        log.info("Login success!!!");

        Users users  = (Users)authentication.getPrincipal();

        String accessToken = JWTUtil.generateToken(claims, 10); //10분
        String refreshToken = JWTUtil.generateToken(claims, 60*24); 
    }

}
