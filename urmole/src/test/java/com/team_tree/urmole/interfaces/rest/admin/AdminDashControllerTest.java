package com.team_tree.urmole.interfaces.rest.admin;

import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.team_tree.urmole.application.service.admin.DashboardService;
import com.team_tree.urmole.interfaces.dto.response.health.HealthResponse;
import com.team_tree.urmole.interfaces.dto.response.health.ServiceHealthStatus;

@ExtendWith(MockitoExtension.class)
@DisplayName("AdminDashController 단위 테스트")
class AdminDashControllerTest {

    @Mock
    private DashboardService dashboardService;

    @InjectMocks
    private AdminDashController adminDashController;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(adminDashController).build();
    }

    @Test
    @DisplayName("성공: health 엔드포인트가 정상 응답 반환")
    void testGetHealth_Success() throws Exception {
        // Given
        List<ServiceHealthStatus> services = List.of(
                ServiceHealthStatus.builder()
                        .name("database")
                        .status("UP")
                        .latencyMs(15L)
                        .build()
        );
        HealthResponse response = HealthResponse.builder()
                .status("HEALTHY")
                .timestamp(LocalDateTime.now())
                .services(services)
                .build();

        // Use org.mockito.Mockito.when
        org.mockito.Mockito.when(dashboardService.checkHealth()).thenReturn(response);

        // When & Then
        mockMvc.perform(get("/api/admin/dash/health"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("HEALTHY"))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.services").isArray())
                .andExpect(jsonPath("$.services[0].name").value("database"))
                .andExpect(jsonPath("$.services[0].status").value("UP"));

        verify(dashboardService).checkHealth();
    }
}
