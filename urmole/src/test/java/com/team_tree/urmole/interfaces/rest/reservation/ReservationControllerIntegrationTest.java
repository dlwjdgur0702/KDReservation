package com.team_tree.urmole.interfaces.rest.reservation;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.team_tree.urmole.UrmoleApplication;

@SpringBootTest(classes = UrmoleApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("ReservationController 마이페이지 예약 조회 엔드포인트 통합 테스트")
class ReservationControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @WithMockUser(username = "test@example.com", authorities = {"ROLE_USER"})
    @DisplayName("성공: 인증된 사용자는 마이페이지 예약 목록 조회 가능")
    void testGetMyReservations_Success_AuthenticatedUser() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/reservations/my"))
                .andDo(print())
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("실패: 인증되지 않은 사용자는 401 Unauthorized 반환")
    void testGetMyReservations_Fail_Unauthorized() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/reservations/my"))
                .andDo(print())
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "test@example.com", authorities = {"ROLE_USER"})
    @DisplayName("성공: status 파라미터로 필터링된 예약 목록 조회")
    void testGetMyReservations_Success_WithStatusFilter() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/reservations/my")
                        .param("statuses", "CONFIRMED"))
                .andDo(print())
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(username = "test@example.com", authorities = {"ROLE_USER"})
    @DisplayName("성공: cursor와 limit 파라미터로 페이지네이션")
    void testGetMyReservations_Success_WithCursorAndLimit() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/reservations/my")
                        .param("cursor", "2024-04-14T10:00:00")
                        .param("limit", "20"))
                .andDo(print())
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(username = "test@example.com", authorities = {"ROLE_USER"})
    @DisplayName("성공: 복수의 status 파라미터로 필터링")
    void testGetMyReservations_Success_WithMultipleStatuses() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/reservations/my")
                        .param("statuses", "CONFIRMED")
                        .param("statuses", "PENDING"))
                .andDo(print())
                .andExpect(status().isOk());
    }
}
