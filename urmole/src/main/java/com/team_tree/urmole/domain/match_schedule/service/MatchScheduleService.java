package com.team_tree.urmole.domain.match_schedule.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

public interface MatchScheduleService {
    MatchScheduleRespDTO create(MatchScheduleCreateDTO dto);
    PageResponseDTO<MatchScheduleRespDTO> page(PageRequestDTO dto);
}
