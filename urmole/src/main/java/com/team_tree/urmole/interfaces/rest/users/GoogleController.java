package com.team_tree.urmole.interfaces.rest.users;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.application.service.auth.GoogleOauthService;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@RestController
@RequestMapping("/api/oauth")
@RequiredArgsConstructor
@Log4j2
public class GoogleController {

    private final GoogleOauthService googleOauthService;

    @PostMapping("google")
    public ResponseEntity<?> GoogleLogin(@RequestParam("code") String code) {
        // log.info("Google Login 요청 수신 : code = {}", code);
        // // return googleOauthService.googleLogin(code);
        // return ResponseEntity.ok().build();

        log.info("1. 컨트롤러 진입 성공: code = {}", code);

        if (googleOauthService == null) {
            log.error("❌ 서비스 객체가 null입니다! 주입 확인 필요");
            return ResponseEntity.status(500).body("Service Injection Error");
        }

        log.info("2. 서비스 호출 직전...");
        return googleOauthService.googleLogin(code);

    }

}
