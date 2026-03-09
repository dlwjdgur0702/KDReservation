package com.team_tree.urmole.domain.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.repository.UsersRepository;
import com.team_tree.urmole.domain.user.service.UsersServiceImpl;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UsersRespDTO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class) // JUnit 5와 Mockito 연동
class UserServiceTests {

    @Mock
    private UsersRepository usersRepository;

    @Mock
    private ModelMapper modelMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UsersServiceImpl usersService; // Mock 객체들이 주입된 테스트 대상

    @Test
    @DisplayName("회원가입 성공 테스트: 비밀번호 암호화 및 저장 로직 검증")
    void register_success() {
        // --- Given (준비) ---
        // 1. 요청 DTO 생성
        UsersRegisterDTO registerDTO = new UsersRegisterDTO();
        registerDTO.setEmail("test@example.com");
        registerDTO.setPassword("rawPassword123");
        registerDTO.setName("테스터");

        // 2. Mock 동작 정의
        String encodedPassword = "encodedPassword123";
        
        // passwordEncoder가 호출되면 암호화된 문자열 반환
        given(passwordEncoder.encode(registerDTO.getPassword())).willReturn(encodedPassword);

        // 저장될 예상 User 엔티티 (Service 로직 내 빌더 패턴 결과와 유사하게 설정)
        Users savedUser = Users.builder()
                .id(1L)
                .email(registerDTO.getEmail())
                .password(encodedPassword)
                .name(registerDTO.getName())
                .role(Role.user)
                .build();

        // repository.save가 호출되면 위의 savedUser 반환
        given(usersRepository.save(any(Users.class))).willReturn(savedUser);

        // 반환할 응답 DTO 설정
        UsersRespDTO expectedResp = new UsersRespDTO();
        expectedResp.setEmail("test@example.com");
        expectedResp.setName("테스터");
        

        // modelMapper가 호출되면 응답 DTO 반환
        given(modelMapper.map(any(Users.class), eq(UsersRespDTO.class))).willReturn(expectedResp);

        // --- When (실행) ---
        UsersRespDTO result = usersService.register(registerDTO);

        // --- Then (검증) ---
        // 1. 결과값 검증
        assertThat(result).isNotNull();
        assertThat(result.getEmail()).isEqualTo("test@example.com");
        assertThat(result.getName()).isEqualTo("테스터");

        // 2. 행위 검증 (실제로 로직이 수행되었는지)
        // 비밀번호 암호화가 1번 수행되었는지
        verify(passwordEncoder, times(1)).encode("rawPassword123");
        // 레포지토리 저장 메소드가 1번 호출되었는지
        verify(usersRepository, times(1)).save(any(Users.class));
    }
}