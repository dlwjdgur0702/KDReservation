package com.team_tree.urmole.interfaces.rest.users;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.auth.exception.AuthErrorCode;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.service.UsersService;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.infrastructure.external.notification.email.EmailService;
import com.team_tree.urmole.infrastructure.external.notification.email.dto.AdminEmailSendRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UserSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UserDetailResponseDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@RestController
@Log4j2
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UsersController {

    private final UsersService usersService;
    private final EmailService emailService;

    @PostMapping("/register")
    public Map<String, String> register(@Valid @RequestBody UsersRegisterDTO usersRegisterDTO) {

        log.info("UsersRegisterDTO : " + usersRegisterDTO);
        Users registerUser = usersService.register(usersRegisterDTO);
        return Map.of("email", registerUser.getEmail());
    }

    @PutMapping("/{id}/roles")
    // TODO: 실무에서는 아래 어노테이션 활성화 시켜주세요.
    // @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Boolean> addRole(@PathVariable("id") Long id, @RequestParam("role") String role) {
        log.info("Adding role '{}' to user with ID {}", role, id);
        usersService.addRole(id, role);
        return ResponseEntity.ok(true);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Users> findById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(usersService.findById(id));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Users> getUserInfo() {
        // JWTCheckFilter가 이미 토큰을 검증하고 SecurityContextHolder에 설정함
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BusinessException(AuthErrorCode.AUTHENTICATION_FAILED);
        }

        Users user = (Users) authentication.getPrincipal();

        user = usersService.findByEmail(user.getEmail());
        log.info(user);
        return ResponseEntity.ok(user);
    }

    // 관리자용 회원 목록 조회 (페이징+검색)
    @GetMapping("/admin/list")
    // @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<PageResponseDTO<Users>> getUserList(
            @ModelAttribute UserSearchDTO searchDTO, @ModelAttribute PageRequestDTO pageDTO) {

        log.info("전체 회원 정보를 조회합니다...");
        log.info(searchDTO);
        log.info(pageDTO);
        PageResponseDTO<Users> userPage = usersService.getAllUsers(searchDTO, pageDTO);
        return ResponseEntity.ok(userPage);
    }

    @GetMapping("/admin/{id}")
    // @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<UserDetailResponseDTO> getUserDetail(@PathVariable("id") Long id) {
        log.info("회원 상세 정보를 조회합니다. ID : {}", id);

        UserDetailResponseDTO responseDTO = usersService.getUserDetail(id);

        return ResponseEntity.ok(responseDTO);
    }

    @PostMapping("/admin/send-email")
    // @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<String> sendEmail(@RequestBody AdminEmailSendRequestDTO request) {

        emailService.sendGeneralEmail(
                request.getTo(),
                request.getSubject(),
                request.getContent());
        return ResponseEntity.ok("이메일 발송 성공");
    }

}