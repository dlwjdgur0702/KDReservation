package com.team_tree.urmole.global.handler.login;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.Map;

import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;

import com.google.gson.Gson;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class LoginFailHandler implements AuthenticationFailureHandler{
    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
            AuthenticationException exception) throws IOException, ServletException {
                log.info("login fail: " + exception.getMessage());

                Gson gson = new Gson();

                //JSON 데이터 생성
                String json = gson.toJson(Map.of("error", "ERROR_LOGIN"));

                response.setContentType("application/json");
            
                PrintWriter printWriter = response.getWriter();
                printWriter.println(json);
                printWriter.flush(); //버퍼 비우기
                printWriter.close();
                
    }

}
