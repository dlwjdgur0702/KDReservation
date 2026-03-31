package com.team_tree.urmole.global.common.util;

import com.team_tree.urmole.global.error.exception.CustomCookieException;

import jakarta.servlet.http.Cookie;
import lombok.extern.log4j.Log4j2;

@Log4j2
public class CookieUtil {

    /**
     * 쿠키 배열에서 지정된 이름의 쿠키 값을 반환
     * @param name 쿠키 이름
     * @param cookies 쿠키 배열 (HttpServletRequest.getCookies())
     * @return 쿠키 값
     * @throws CustomCookieException 쿠키를 찾을 수 없는 경우
     */
    public static String getCookie(String name, Cookie[] cookies) {
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (name.equals(cookie.getName())) {
                    log.debug("쿠키에서 {} 발견", name);
                    return cookie.getValue();
                }
            }
        }
        log.warn("CookieUtil.getCookie() : 쿠키에서 {}를 찾을 수 없음", name);
        return null;   
    }
}
