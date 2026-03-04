package com.team_tree.urmole.domain.match_schedule.service;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

public interface MatchScheduleService {
    public MatchScheduleRespDTO create(MatchScheduleCreateDTO dto);
    public PageResponseDTO<MatchScheduleRespDTO> search(MatchScheduleSearchDTO searchDTO, PageRequestDTO pageRequestDTO);
    public MatchScheduleRespDTO findOne(Long id);
    public MatchScheduleRespDTO update(Long id, MatchScheduleUpdateDTO dto);
    public void delete(Long id);
}
