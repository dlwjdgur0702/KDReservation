package com.team_tree.urmole.domain.match_schedule.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.domain.match_schedule.model.MatchSchedule;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleSearchDTO;

public interface MatchScheduleCustomRepository {
    public Page<MatchSchedule> search(MatchScheduleSearchDTO searchDTO, Pageable pageable);
}
