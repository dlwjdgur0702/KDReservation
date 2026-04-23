package com.team_tree.urmole.application.service.auth;

import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.gson.Gson;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.domain.user.service.UsersService;
import com.team_tree.urmole.global.common.util.JWTUtil;
import com.team_tree.urmole.global.common.util.NetworkUtil;
import com.team_tree.urmole.infrastructure.redis.repository.RedisRepository;
import com.team_tree.urmole.interfaces.dto.request.auth.KakaoUserInfo;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@RequiredArgsConstructor
@Log4j2
public class KakaoOauthService {


    @Value("${app.team_tree.time.token.access}")
    private Long accessTokenExpiredDate;

    @Value("${app.team_tree.time.token.refresh}")
    private Long refreshTokenExpiredDate;

    @Value("${app.team_tree.time.token.refresh.rediskey}")
    private String refreshKey;

    @Value("${app.cookie.secure}")
    private boolean isSecure;

    @Value("${app.cookie.access.token.var}")
    private String accessTokenKey;

    @Value("${app.cookie.refresh.token.var}")
    private String refreshTokenIdKey;

    @Value("${app.oauth.kakao.redirect_uri}")
    private String redirectURI;

    @Value("${app.oauth.kakao.client.id}")
    private String clientId;

    @Value("${app.oauth.kakao.client.secret}")
    private String clientSecret;

    @Value("${com.team_tree.base.url}")
    private String baseUrl;

    private final RedisRepository redisRepository;
    private final UsersService usersService;
    private final ObjectMapper objectMapper;

    // 기본이 되는 RestTemplate 구성
    private final RestTemplate restTemplate = new RestTemplate();

    public ResponseEntity<?> kakaoLogin(String authCode) {

        String tokenUrl = "https://kauth.kakao.com/oauth/token";

        MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
        params.add("grant_type", "authorization_code");
        params.add("client_id", clientId);
        params.add("redirect_uri", redirectURI);
        params.add("code", authCode);
        params.add("client_secret", clientSecret);
     
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        HttpEntity<MultiValueMap<String, String>> request =
        new HttpEntity<>(params, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(tokenUrl, request, String.class);

            log.info("Kakao Token Status: {}", response.getStatusCode());
            
            String accessToken = JWTUtil.parseAccessToken(response.getBody());
            //사용자 정보 조회
            KakaoUserInfo userInfo = getUserInfo(accessToken);
            
            if (userInfo == null) {
                log.error("Failed to get userInfo from Kakao");
                return ResponseEntity.status(500).body("카카오로부터 유저 정보를 가져오는데 실패했습니다.");
            }

            log.info("Kakao User Info: {}", userInfo);
            
            return processUser(userInfo);
        } catch (Exception e) {
            log.error("Kakao Login Error: {}", e.getMessage(), e);
            throw new RuntimeException("카카오 로그인 중 오류 발생: " + e.getMessage());
        }
    }

    private KakaoUserInfo getUserInfo(String accessToken) {

        String url = "https://kapi.kakao.com/v2/user/me";

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);

        HttpEntity<?> request = new HttpEntity<>(headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                request,
                String.class);
            
            Gson gson = new Gson();
            return gson.fromJson(response.getBody(), KakaoUserInfo.class);
        } catch (Exception e) {
            log.error("Get Kakao UserInfo Error: {}", e.getMessage());
            return null;
        }
    }

    private ResponseEntity<?> processUser(KakaoUserInfo userInfo) {        
        try {
            // 헤더
            HttpHeaders headers = new HttpHeaders();
            // 유저 변환
            Users user = usersService.kakaoRegister(userInfo);
            // 클레임
            Map<String, Object> claims = user.getClaims();
            // 클레임으로 토큰 생성.
            String accessToken = JWTUtil.generateToken(claims, accessTokenExpiredDate);
            String refreshToken = JWTUtil.generateToken(claims, refreshTokenExpiredDate);
            // 리프레쉬 토큰 아이디 생성하고, redis에 저장.
            String refreshTokenId = UUID.randomUUID().toString();
            String redisKey = refreshKey + refreshTokenId;

            try {
                String email = (String) claims.get("email");
                String refreshTokenInfo = objectMapper.writeValueAsString(
                    new RefreshTokenInfo(email, refreshToken)
                );
                redisRepository.save(redisKey, refreshTokenInfo, refreshTokenExpiredDate);
            } catch (Exception e) {
                log.error("Redis save error: {}", e.getMessage());
                // Redis is optional for some flows but mandatory for refresh. 
                // Let's decide if we want to fail or continue. 
                // Usually better to fail if it's security related.
                throw new RuntimeException("Redis 저장 실패: " + e.getMessage());
            }
            
            //accessToken, refreshTokenId 생성
            ResponseCookie accessCookie = ResponseCookie.from(accessTokenKey, accessToken)
                    .httpOnly(true)
                    .secure(isSecure)
                    .domain(NetworkUtil.extractDomain(baseUrl))
                    .sameSite("Lax")
                    .maxAge(accessTokenExpiredDate)
                    .path("/")
                    .build();

            ResponseCookie refreshIdCookie = ResponseCookie.from(refreshTokenIdKey, refreshTokenId)
                    .httpOnly(true)
                    .secure(isSecure)
                    .domain(NetworkUtil.extractDomain(baseUrl))
                    .sameSite("Lax")
                    .maxAge(refreshTokenExpiredDate) // Fixed maxAge to refreshTokenExpiredDate
                    .path("/")
                    .build();
            // 헤더에 쿠키 넣기
            headers.add(HttpHeaders.SET_COOKIE, accessCookie.toString());
            headers.add(HttpHeaders.SET_COOKIE, refreshIdCookie.toString());

            // 응답에 헤더 넣기
            return ResponseEntity.ok().headers(headers).body(user);
        } catch (Exception e) {
            log.error("Process User Error: {}", e.getMessage(), e);
            throw new RuntimeException("유저 처리 중 오류 발생: " + e.getMessage());
        }
    }

    private record RefreshTokenInfo(
        String email,
        String refreshToken
    ) {}

}
