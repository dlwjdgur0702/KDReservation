package com.team_tree.urmole.domain.user.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;

import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.infrastructure.external.notification.email.dto.AdminEmailSendRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.auth.GoogleUserInfo;
import com.team_tree.urmole.interfaces.dto.request.auth.KakaoUserInfo;
import com.team_tree.urmole.interfaces.dto.request.user.UserSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersRegisterDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersResetPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.request.user.UsersSearPasswordReqDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.user.UserDetailResponseDTO;

public interface UsersService {

    // public Users login(String email, String password);

    public Users findById(Long id);

    public Page<Users> findAll(Pageable pageable);

    public Users register(UsersRegisterDTO dto);

    public Users findByEmail(String email);

    public void addRole(Long id, String role);

    public ResponseEntity<Users> verifyUserInfoByToken(String token);

    public Users kakaoRegister(KakaoUserInfo userInfo);

    public Users googleRegister(GoogleUserInfo userInfo);

    public PageResponseDTO<Users> getAllUsers(UserSearchDTO dto, PageRequestDTO requestDTO);
    //페이징된 전체 회원 목록 가져오기, UsersCustomRepository 연결

    public UserDetailResponseDTO getUserDetail(Long id);
    //회원 상세 정보 조회 (정보+ 결제 내역 )

    void adminEmailSend(AdminEmailSendRequestDTO dto);
    //특정 회원에게 메일 송부 (정보)

    void sendResetPasswordLink(UsersSearPasswordReqDTO searchDTO);
    //사용자가 비번 변경 요청했을 때 이메일을 발송

    void resetPassword(UsersResetPasswordReqDTO resetDTO);
    //실제 토큰을 검증하고 비밀번호를 변경

    public void verifyPhoneNumber(String impUid);

    // public boolean verifyPhoneNumber();
    // void deleteUser(Long id);
}