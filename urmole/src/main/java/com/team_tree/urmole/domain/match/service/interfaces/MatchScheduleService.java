package com.team_tree.urmole.domain.match.service.interfaces;
import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;

public interface MatchScheduleService {
    public Long create(ScheduleCreateDTO dto);
    public PageResponseDTO<MatchSchedule> search(ScheduleSearchDTO searchDTO, PageRequestDTO pageRequestDTO);
    public MatchSchedule findOne(Long id);
    public MatchSchedule update(Long id, MatchScheduleUpdateDTO dto);
    public void delete(Long id);
}
