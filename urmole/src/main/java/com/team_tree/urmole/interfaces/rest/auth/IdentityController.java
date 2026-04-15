package com.team_tree.urmole.interfaces.rest.auth;

import com.team_tree.urmole.application.service.auth.IdentityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class IdentityController {
    private final IdentityService identityService;

    @GetMapping("/verify/{impUid}")
    public ResponseEntity<Map<String, Object>> getIdentityInfo(@PathVariable String impUid) {
        log.info("[IdentityController] 인증 요청 수신: {}", impUid);
        return ResponseEntity.ok(identityService.getVerifiedIdentity(impUid));
    }
}