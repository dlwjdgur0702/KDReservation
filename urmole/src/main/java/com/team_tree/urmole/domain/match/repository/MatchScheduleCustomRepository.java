package com.team_tree.urmole.domain.match.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleSearchDTO;

public interface MatchScheduleCustomRepository {
    public Page<MatchScheduleEntity> search(ScheduleSearchDTO searchDTO, Pageable pageable);
    public Optional<MatchScheduleEntity> findOne(Long id);
}
