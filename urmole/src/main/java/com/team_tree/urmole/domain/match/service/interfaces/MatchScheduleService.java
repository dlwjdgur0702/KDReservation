package com.team_tree.urmole.domain.match.service.interfaces;
import java.util.List;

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

    /**
     * 현재 날짜 기준 N일간의 경기 일정 조회
     * @param days 조회할 일수 (1 ~ 30)
     * @return 경기 일정 리스트
     */
    List<MatchSchedule> findUpcomingDays(int days);

    /**
     * 특정 연/월에 해당하는 모든 경기 일정 조회
     * @param year 연도
     * @param month 월 (1-12)
     * @return 경기 일정 리스트
     */
    List<MatchSchedule> findByMonth(int year, int month);
}
