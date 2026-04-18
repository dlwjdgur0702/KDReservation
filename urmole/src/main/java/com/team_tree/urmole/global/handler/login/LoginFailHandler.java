package com.team_tree.urmole.global.handler.login;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;

import com.google.gson.Gson;
import com.team_tree.urmole.domain.user.exception.UsersRuntimeException;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class LoginFailHandler implements AuthenticationFailureHandler{
    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
            AuthenticationException exception) throws IOException {
                response.setStatus(HttpStatus.UNAUTHORIZED.value());
                response.setContentType("application/json;charset=UTF-8");
                Gson gson = new Gson();
                log.info(exception.getMessage());
                log.info("" + response.getStatus());
                //JSON 데이터 생성
                
                String json = gson.toJson(Map.of("status", response.getStatus(), "message", exception.getMessage()));
                
                PrintWriter printWriter = response.getWriter();
                printWriter.write(json);
                printWriter.flush(); //버퍼 비우기
                printWriter.close();
                // log.info(exception.getMessage());

                // if (exception instanceof UsersRuntimeException) {
                    // ErrorResponseDTO res = ErrorResponseDTO.builder()
                    // .status(HttpStatus.UNAUTHORIZED.value())
                    // .message(exception.getMessage())
                    // .timestamp(LocalDateTime.now())
                    // .build();
                    
                    // String result = objectMapper.writeValueAsString(res);
                    // response.sendError(401, exception.getMessage());
                    // printWriter.write();
                    // printWriter.flush(); //버퍼 비우기
                    // printWriter.close();
                // }
                
                // printWriter.println(json);
                // response.sendRedirect("/");
    }

}
