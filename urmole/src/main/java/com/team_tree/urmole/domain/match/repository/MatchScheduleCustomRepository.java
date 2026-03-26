package com.team_tree.urmole.domain.match.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleSearchDTO;

public interface MatchScheduleCustomRepository {
    public Page<MatchScheduleEntity> search(ScheduleSearchDTO searchDTO, Pageable pageable);
    public Optional<MatchScheduleEntity> findOne(Long id);

    /**
     * 현재 날짜 기준 N일간의 경기 일정 조회
     * @param start 시작 일시
     * @param end 종료 일시
     * @return 경기 일정 리스트
     */
    List<MatchScheduleEntity> findByMatchDateBetween(LocalDateTime start, LocalDateTime end);

    /**
     * 특정 연/월에 해당하는 모든 경기 일정 조회
     * @param year 연도
     * @param month 월 (1-12)
     * @return 경기 일정 리스트
     */
    List<MatchScheduleEntity> findByMonth(int year, int month);
}
