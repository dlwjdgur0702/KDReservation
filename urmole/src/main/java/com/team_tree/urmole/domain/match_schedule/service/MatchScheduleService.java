package com.team_tree.urmole.domain.match_schedule.service;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

public interface MatchScheduleService {
    MatchScheduleRespDTO create(MatchScheduleCreateDTO dto);
    
}
