package com.team_tree.urmole.global.common.util;

import java.time.ZonedDateTime;
import java.util.Date;
import java.util.Map;

import javax.crypto.SecretKey;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.global.error.code.impl.JwtErrorCode;
import com.team_tree.urmole.global.error.exception.CustomJWTException;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.InvalidClaimException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.Keys;
import lombok.extern.log4j.Log4j2;

@Log4j2
public class JWTUtil { //토큰 발행

    private static String key = "1234567890123456789012345678901234567890";

    //토큰 생성
    public static String generateToken(Map<String, Object> valueMap, long second) {
        SecretKey key = null;

        try{
            key = Keys.hmacShaKeyFor(JWTUtil.key.getBytes("UTF-8"));
        } catch (Exception e) {
            throw new RuntimeException(e.getMessage());
        }

        String jwtStr = Jwts.builder()
        .setHeader(Map.of("type", "JWT"))
        .setClaims(valueMap)
        .setIssuedAt(Date.from(ZonedDateTime.now().toInstant()))
        .setExpiration(Date.from(ZonedDateTime.now().plusSeconds(second).toInstant()))
        .signWith(key)
        .compact();


        return jwtStr;
    }

    public static Map<String, Object> validateToken(String token) {

        Map<String, Object> claim = null;

        try{
            SecretKey key = Keys.hmacShaKeyFor(JWTUtil.key.getBytes("UTF-8"));

            claim = Jwts.parserBuilder()
            .setSigningKey(key)
            .build()
            .parseClaimsJws(token)
            .getBody();
        
        }catch (MalformedJwtException malformedJwtException) {
            throw new CustomJWTException(JwtErrorCode.MELFORMED_TOKEN);
        }catch (ExpiredJwtException expiredJwtException) {
            throw new CustomJWTException(JwtErrorCode.EXPIRED_TOKEN);
        }catch (InvalidClaimException invalidClaimException) {
            throw new CustomJWTException(JwtErrorCode.INVALID_CLAIMS); 
        }catch (JwtException jwtException) {
            throw new CustomJWTException(JwtErrorCode.UNSUPPORTED_TOKEN);
        }catch (Exception e) {
            throw new CustomJWTException(JwtErrorCode.UNOWN_ERROR);
        }

        return claim;
    }

    public static String parseAccessToken(String body) {
        try{
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode jsonNode = objectMapper.readTree(body);
            return jsonNode.get("access_token").asText();
        } catch (Exception e) {
            throw new RuntimeException("AccessToken 파싱 실패");
        }
    }
}
