package com.team_tree.urmole.domain.user.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.application.service.auth.IdentityService;
import com.team_tree.urmole.domain.auth.exception.AuthErrorCode;
import com.team_tree.urmole.domain.user.exception.UsersRuntimeException;
import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.UserStatus;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.error.exception.BusinessException;
import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;
import com.team_tree.urmole.infrastructure.external.notification.email.EmailService;
import com.team_tree.urmole.infrastructure.external.notification.email.dto.AdminEmailSendRequestDTO;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UsersRepository;
import com.team_tree.urmole.interfaces.dto.request.auth.GoogleUserInfo;
import com.team_tree.urmole.interfaces.dto.request.auth.KakaoUserInfo;
import com.team_tree.urmole.interfaces.dto.request.user.UserSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersResetPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersSearPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UserDetailResponseDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@RequiredArgsConstructor
public class UsersServiceImpl<UserEntity> implements UsersService {

    private final UsersRepository usersRepository;
    private final PasswordEncoder passwordEncoder;

    private final EmailService emailService;

    private final StringRedisTemplate redisTemplate; 
    private final IdentityService identityService; // 추가 

    // modelMapper 대신 fromEntity custom mapper 사용.
    // private final ModelMapper modelMapper;

    //REDIS 설정값
    @Value("${app.frontend.url}")
    private String frontendUrl;
    private static final String REDIS_PREFIX = "PW+RESET:";

    @Override
    @Transactional
    public Users register(UsersRegisterDTO dto) { // Id 생성

        Map<String, Object> identityData = identityService.getVerifiedIdentity(dto.getImpUid());
        String verifiedPhone = (String) identityData.get("phone");

        // 하이픈 제거 후 숫자만 비교
        String inputPhone = dto.getPhone().replaceAll("[^0-9]", "");
        String normalizedVerifiedPhone = verifiedPhone != null ? verifiedPhone.replaceAll("[^0-9]", "") : "";

        if (!inputPhone.equals(normalizedVerifiedPhone)) {
            throw new RuntimeException("본인인증 정보와 입력한 전화번호가 일치하지 않습니다.");
        }

        if (usersRepository.existsByEmail(dto.getEmail())) {
            throw UsersRuntimeException.USER_ALREADY_EXISTS();
            // 이메일 중복 검사
        }

        if (dto.getEmail() == null || !dto.getEmail().contains("@")) {
            throw UsersRuntimeException.INVALID_EAMIL_FORMAT();
            // 이메일 형식 검사
        }

        if (dto.getPassword() == null || dto.getPassword().length() < 8) {
            throw UsersRuntimeException.INVALID_PASSWORD_FORMAT();
            // 비밀번호 형식 검사
        }

        String encodedPassword = passwordEncoder.encode(dto.getPassword()); // 비번 암호화

        UsersEntity entity = UsersEntity.builder()
                .email(dto.getEmail())
                .password(encodedPassword)
                .name(dto.getName())
                .roles(List.of(Role.USER))
                .provider("LOCAL")
                .status(UserStatus.ACTIVE)
                .phone(dto.getPhone())
                .phoneVerified(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        usersRepository.save(entity);

        return Users.fromEntity(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public Users findById(Long id) { // Id 찾기
        UsersEntity entity = getOne(id);
        return Users.fromEntity(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public Users findByEmail(String email) { // 이메일 찾기
        UsersEntity entity = usersRepository.findByEmail(email)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        return Users.fromEntity(entity);
    }

    @Override
    public Page<Users> findAll(Pageable pageable) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'findAll'");
    }

    private UsersEntity getOne(Long id) {
        return usersRepository.findById(id)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
    }

    @Override
    @Transactional
    public void addRole(Long id, String role) {
        Optional<Role> or = Optional.ofNullable(Role.valueOf(role));

        if (!or.isPresent()) {
            throw UsersRuntimeException.USER_ROLE_INCORRECT();
        }

        Role result = or.get();
        UsersEntity entity = getOne(id);
        if (entity.getRoles().contains(result)) {
            throw UsersRuntimeException.USER_ROLE_EXSIST();
        }

        entity.addRole(result);
        usersRepository.save(entity);
    }

    @Override
    @Transactional
    public Users kakaoRegister(KakaoUserInfo userInfo) {
        String email = userInfo.getKakaoAccount().getEmail();
        String name = userInfo.getKakaoAccount().getProfile().getNickname();
        String providerId = userInfo.getId().toString();
        LocalDateTime now = LocalDateTime.now();

        Optional<UsersEntity> ou = usersRepository.findByEmail(email);

        if (ou.isPresent()) {
            if (!ou.get().getProvider().equals(("KAKAO"))) {
                throw UsersRuntimeException.USER_ALREADY_EXISTS();
            }
            Users user = Users.fromEntity(ou.get());
            return user;
        } else {
            UsersEntity entityBuilder = UsersEntity.builder()
                    .email(email)
                    .password(UUID.randomUUID().toString())
                    .phone(null)
                    .phoneVerified(false)
                    .createdAt(now)
                    .updatedAt(now)
                    .name(name)
                    .provider("KAKAO")
                    .providerId(providerId)
                    .roles(List.of(Role.USER))
                    .status(UserStatus.ACTIVE)
                    .build();
            Users savedUser = Users.fromEntity(usersRepository.save(entityBuilder));
            return savedUser;
        }
    }

    @Override
    @Transactional
    public Users googleRegister(GoogleUserInfo userInfo) {
        String email = userInfo.getEmail();
        String name = userInfo.getName();
        String providerId = userInfo.getSub(); // 구글의 고유 ID
        LocalDateTime now = LocalDateTime.now();

        Optional<UsersEntity> ou = usersRepository.findByEmail(email);
        
        if (ou.isPresent()) {
            if (!ou.get().getProvider().equals(("GOOGLE"))) {
                throw UsersRuntimeException.USER_ALREADY_EXISTS();
            }
            Users user = Users.fromEntity(ou.get());
            return user;
        } else {
            UsersEntity entityBuilder = UsersEntity.builder()
                    .email(email)
                    .password(UUID.randomUUID().toString())
                    .phone(null)
                    .phoneVerified(false)
                    .createdAt(now)
                    .updatedAt(now)
                    .name(name)
                    .provider("GOOGLE")
                    .providerId(providerId)
                    .roles(List.of(Role.USER)) // 기본 권한
                    .status(UserStatus.ACTIVE)
                    .build();
            Users savedUser = Users.fromEntity(usersRepository.save(entityBuilder));
            return savedUser;
        }

        
    }

    @Override
    @Transactional
    public ResponseEntity<Users> verifyUserInfoByToken(String token) {
        Map<String, Object> claims = JWTUtil.validateToken(token);
        String email = (String) claims.get("email");
        UsersEntity entity = usersRepository.findByEmail(email)
                .orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        return ResponseEntity.ok(Users.fromEntity(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDTO<Users> getAllUsers(UserSearchDTO dto, PageRequestDTO requestDTO) {
        log.info("모든 회원 목록을 조회합니다. 설정 : {}", requestDTO);

        // 2. 페이징 설정 (프론트의 1페이지를 DB의 0페이지로 변환)
        Pageable pageable = PageRequest.of(
                requestDTO.getPage() - 1,
                requestDTO.getSize());

        // 3. 리포지토리 검색 호출 (UsersRepositoryImpl의 search 메서드)
        Page<UsersEntity> page = usersRepository.search(dto, pageable);

        // 4. 엔티티 리스트를 DTO 리스트로 변환
        List<Users> result = page.getContent()
                .stream()
                .map(entity -> Users.fromEntity(entity))
                .collect(Collectors.toList());
        
        // 5. 만든 PageResponseDTO에 담아서 반환
        log.info("회원 목록 조회 완료: 총 {}명", page.getTotalElements());
        
        return new PageResponseDTO<>(result, requestDTO, page.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
        public UserDetailResponseDTO getUserDetail(Long id) {
        UsersEntity entity = usersRepository.findById(id)
                .orElseThrow(() -> new BusinessException(AuthErrorCode.USER_NOT_FOUND));

        Users user = Users.fromEntity(entity);

        return UserDetailResponseDTO.from(user);

    }

    @Override
    @Transactional //메일 발송 로그를 DB에 남기거나 상태 변경
    public void adminEmailSend(AdminEmailSendRequestDTO dto) {
        log.info("관리자 이메일 발송 프로세스 시작 : 수신자 = {}", dto.getTo());

        // 회원 존재 여부 확인 (특정 회원 확인)
        UsersEntity entity = usersRepository.findByEmail(dto.getTo())
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 회원입니다." + dto.getTo()));

        //탈퇴 회원인지 확인    
        if("WITHDRAWN".equals(entity.getStatus().name())) {
            throw new IllegalStateException("탈퇴한 회원에게는 메일을 보낼 수 없습니다.");
        }
        
        try {
            emailService.sendGeneralEmail(
                entity.getEmail(), 
                dto.getSubject(), 
                dto.getContent());
            log.info("이메일 발송 명령 완료: 대상 = {}", entity.getEmail());
        } catch(Exception e) {
            log.error("이메일 발송 중 오류 발생 : " , e);
            throw new RuntimeException("메일 발송 서버에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.");
        }

    }

    @Override
    @Transactional
    public void sendResetPasswordLink(UsersSearPasswordReqDTO searchDTO) {

        String email = searchDTO.getEmail();
        
        // TODO: 이메일을 이용한 Provider 검증 - providerId가 존재하거나 provider가 LOCAL이 아닌 경우 예외 발생

        if(!usersRepository.existsByEmail(email)) {
            throw GlobalRuntimeException.ENTITY_NOT_FOUND();
        }

        Map<String, Object> valueMap = Map.of("email", email, "purpose", "password_reset");
        String token = JWTUtil.generateToken(valueMap, 600);

        redisTemplate.opsForValue().set(
            REDIS_PREFIX + token,
            email,
            Duration.ofMinutes(10)
        ); //(key : 토큰, value : 이메일, TTL : 10분)

        String resetLink = frontendUrl + "/reset-password?token=" + token;
        emailService.sendResetPasswordLink(email, resetLink);

        log.info("비밀번호 재설정 링크 발송 완료 : email={}", email);

    }

    @Override
    @Transactional
    public void resetPassword(UsersResetPasswordReqDTO reqDTO) {

        String token = reqDTO.getToken();

        //JWT 기본 검증
        JWTUtil.validateToken(token);

        String storedEmail = redisTemplate.opsForValue().get(REDIS_PREFIX + token);

        if(storedEmail == null) {
            throw GlobalRuntimeException.ENTITY_NOT_FOUND();
        }

        if(!reqDTO.getPassword().equals(reqDTO.getPassword2())) {
            throw new RuntimeException("비밀번호가 일치하지 않습니다.");
        }

        UsersEntity user = usersRepository.findByEmail(storedEmail)
                        .orElseThrow(GlobalRuntimeException::ENTITY_NOT_FOUND);

        // TODO: 이메일을 이용한 Provider 검증 - providerId가 존재하거나 provider가 LOCAL이 아닌 경우 예외 발생

        user.updatePassword(passwordEncoder.encode(reqDTO.getPassword()));

        redisTemplate.delete(REDIS_PREFIX + token);

        log.info("비밀번호 변경 완료 및 Redis 토큰 삭제 : email={}, ", storedEmail);

    }

    @Override
    @Transactional
    public void verifyPhoneNumber(String impUid) {
        Map<String, Object> identify = identityService.getVerifiedIdentity(impUid);
        
        String verifiedName = (String) identify.get("name");
        String verifienPhoneNumber = (String) identify.get("phone");

        if (verifiedName == null || verifienPhoneNumber == null) {
            throw new BusinessException(AuthErrorCode.AUTHENTICATION_FAILED);
        }
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BusinessException(AuthErrorCode.AUTHENTICATION_FAILED);
        }

        Users user = (Users) authentication.getPrincipal();
        UsersEntity entity = usersRepository.findByEmail(user.getEmail()).orElseThrow(() -> GlobalRuntimeException.ENTITY_NOT_FOUND());
        log.info(verifiedName);
        log.info(verifienPhoneNumber);
        entity.updateIdentifyVerification(verifiedName, verifienPhoneNumber);
        usersRepository.save(entity);
    }
}
