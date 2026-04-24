package com.team_tree.urmole.interfaces.rest.users;

import java.util.Map;

import org.springframework.http.HttpHeaders;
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

import com.team_tree.urmole.application.service.auth.CookieTokenService;
import com.team_tree.urmole.domain.auth.exception.AuthErrorCode;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.service.UsersService;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.infrastructure.external.notification.email.EmailService;
import com.team_tree.urmole.infrastructure.external.notification.email.dto.AdminEmailSendRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UserSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersResetPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersSearPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UserDetailResponseDTO;

import jakarta.servlet.http.HttpServletResponse;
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
    private final CookieTokenService cookieTokenService;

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
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<PageResponseDTO<Users>> getUserList(
            @ModelAttribute UserSearchDTO searchDTO, @ModelAttribute PageRequestDTO pageDTO) {

        log.info("전체 회원 정보를 조회합니다...");
        log.info(searchDTO);
        log.info(pageDTO);
        PageResponseDTO<Users> userPage = usersService.getAllUsers(searchDTO, pageDTO);
        return ResponseEntity.ok(userPage);
    }

    @GetMapping("/admin/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<UserDetailResponseDTO> getUserDetail(@PathVariable("id") Long id) {
        log.info("회원 상세 정보를 조회합니다. ID : {}", id);

        UserDetailResponseDTO responseDTO = usersService.getUserDetail(id);

        return ResponseEntity.ok(responseDTO);
    }

    @PostMapping("/admin/send-email")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<String> sendEmail(@RequestBody AdminEmailSendRequestDTO request) {

        emailService.sendGeneralEmail(
                request.getTo(),
                request.getSubject(),
                request.getContent());
        return ResponseEntity.ok("이메일 발송 성공");
    }

    //1단계 : 비번 재설정 이메일 발송 요청
    @PostMapping("/password-reset/request")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> requestPasswordReset(
        @Valid @RequestBody UsersSearPasswordReqDTO searchDTO) {
            log.info("비밀번호 재설정 요청 이메일 : {}", searchDTO.getEmail());
            usersService.sendResetPasswordLink(searchDTO);

            return ResponseEntity.ok("비밀번호 재설정 메일이 발송되었습니다. 메일함을 확인해주세요.");
        }


    //2단계 : 비번 변경 수행
    @PostMapping("/password-reset/confirm")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> confirmReset(@Valid @RequestBody UsersResetPasswordReqDTO reqDTO, HttpServletResponse response) {
        // TODO: 현재유저가 패스워드를 바꾸려는 유저와 같은 지 검증해야함.
        log.info("비밀번호 변경 수행 - 토큰 존재 여부 : {}", reqDTO.getToken() != null);
        if(!reqDTO.getPassword().equals(reqDTO.getPassword2())) {
            return ResponseEntity.badRequest().body("비밀번호가 일치하지 않습니다.");
        }
        usersService.resetPassword(reqDTO);
        HttpHeaders headers = cookieTokenService.deleteJWTCookies();
        
        return ResponseEntity
            .ok()
            .headers(headers)
            .build();
    }
    
    // 본인인증 안된 계정 폰 인증
    

    @GetMapping("/verify/{impUid}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> verifyPhoneNumber(@PathVariable String impUid) {
        usersService.verifyPhoneNumber(impUid);
        log.info("[IdentityController] 인증 요청 수신: {}", impUid);
        return ResponseEntity.ok().build();
    }
}