package com.team_tree.urmole.interfaces.rest.match_schedule;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.team_tree.urmole.domain.match_schedule.service.MatchScheduleService;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

@WebMvcTest(MatchScheduleController.class)
@DisplayName("MatchScheduleController 테스트")
class MatchScheduleControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    // FIXME: @MockBean은 Spring Boot 3.4+에서 deprecated 되었습니다.
    // 향후 Spring Boot 안정화 시 @MockitoBean으로 마이그레이션 필요합니다.
    // 참고: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#mockbean
    @MockBean
    private MatchScheduleService matchScheduleService;

    private MatchScheduleRespDTO matchScheduleRespDTO;
    private MatchScheduleCreateDTO createDTO;
    private MatchScheduleUpdateDTO updateDTO;
    private PageResponseDTO<MatchScheduleRespDTO> pageResponseDTO;

    @BeforeEach
    void setUp() {
        LocalDateTime now = LocalDateTime.now();

        TeamRespDTO homeTeamDTO = TeamRespDTO.builder()
            .id(1L)
            .name("삼성")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();

        TeamRespDTO awayTeamDTO = TeamRespDTO.builder()
            .id(2L)
            .name("KIA")
            .foundationDate(LocalDate.now())
            .createdAt(now)
            .updatedAt(now)
            .build();

        StadiumResponseDTO stadiumDTO = new StadiumResponseDTO();
        stadiumDTO.setId(1L);
        stadiumDTO.setName("대구삼성라이온즈파크");
        stadiumDTO.setCreatedAt(now);
        stadiumDTO.setUpdatedAt(now);

        MatchRespDTO matchRespDTO = MatchRespDTO.builder()
            .id(1L)
            .homeTimeId(homeTeamDTO)
            .awayTimeId(awayTeamDTO)
            .stadiumId(stadiumDTO)
            .createdAt(now)
            .updatedAt(now)
            .build();

        matchScheduleRespDTO = MatchScheduleRespDTO.builder()
            .id(1L)
            .match(matchRespDTO)
            .matchDate(now.plusDays(7))
            .createdAt(now)
            .updatedAt(now)
            .build();

        createDTO = MatchScheduleCreateDTO.builder()
            .homeTeamId(1L)
            .awayTeamId(2L)
            .stadiumId(1L)
            .matchDate(now.plusDays(7))
            .build();

        updateDTO = MatchScheduleUpdateDTO.builder()
            .title("수정된 제목")
            .matchDate(now.plusDays(14))
            .homeTeamId(1L)
            .awayTeamId(2L)
            .stadiumId(1L)
            .build();

        pageResponseDTO = new PageResponseDTO<>(
            List.of(matchScheduleRespDTO),
            new PageRequestDTO(0, 10),
            1
        );
    }

    // ========================
    // GET /api/schedules/{id}
    // ========================
    @Test
    @WithMockUser
    @DisplayName("GET /api/schedules/{id} - 성공: ID로 MatchSchedule 조회")
    void findOne_success() throws Exception {
        // given
        when(matchScheduleService.findOne(1L))
            .thenReturn(matchScheduleRespDTO);

        // when & then
        mockMvc.perform(get("/api/schedules/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L));

        verify(matchScheduleService).findOne(1L);
    }

    // ========================
    // GET /api/schedules/
    // ========================
    @Test
    @WithMockUser
    @DisplayName("GET /api/schedules/ - 성공: MatchSchedule 목록 조회")
    void search_success() throws Exception {
        // given
        when(matchScheduleService.search(any(), any()))
            .thenReturn(pageResponseDTO);

        // when & then
        mockMvc.perform(get("/api/schedules/")
                .param("page", "0")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCount").value(1))
                .andExpect(jsonPath("$.current").value(0))
                .andExpect(jsonPath("$.dtoList[0].id").value(1L));

        verify(matchScheduleService).search(any(), any());
    }

    // ========================
    // POST /api/schedules/
    // ========================
    @Test
    @WithMockUser
    @DisplayName("POST /api/schedules/ - 성공: 새로운 MatchSchedule 생성")
    void create_success() throws Exception {
        // given
        when(matchScheduleService.create(any(MatchScheduleCreateDTO.class)))
            .thenReturn(matchScheduleRespDTO);

        // when & then
        mockMvc.perform(post("/api/schedules/")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L));

        verify(matchScheduleService).create(any(MatchScheduleCreateDTO.class));
    }

    // ========================
    // PUT /api/schedules/{id}
    // ========================
    @Test
    @WithMockUser
    @DisplayName("PUT /api/schedules/{id} - 성공: MatchSchedule 수정")
    void update_success() throws Exception {
        // given
        when(matchScheduleService.update(any(), any(MatchScheduleUpdateDTO.class)))
            .thenReturn(matchScheduleRespDTO);

        // when & then
        mockMvc.perform(put("/api/schedules/{id}", 1L)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L));

        verify(matchScheduleService).update(any(), any(MatchScheduleUpdateDTO.class));
    }

    // ========================
    // DELETE /api/schedules/{id}
    // ========================
    @Test
    @WithMockUser
    @DisplayName("DELETE /api/schedules/{id} - 성공: MatchSchedule 삭제")
    void delete_success() throws Exception {
        // given - void return type, no mocking needed for delete

        // when & then
        mockMvc.perform(delete("/api/schedules/{id}", 1L)
                .with(csrf()))
                .andExpect(status().isOk());

        verify(matchScheduleService).delete(1L);
    }
}
