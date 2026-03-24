package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.stadium.model.StadiumType;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;

public interface StadiumTeamRepository extends JpaRepository<StadiumTeamEntity, Long> {

    
    List<StadiumTeamEntity> findAllByTeamIdOrderByStadiumTypeAsc(Long teamId);

    // 중복 등록 확인용
    Optional<StadiumTeamEntity> findByTeamIdAndStadiumId(Long teamId, Long stadiumId);

    // 특정 팀이 이미 제1구장을 가지고 있는지 확인용
    boolean existsByTeamIdAndStadiumType(Long teamId, StadiumType stadiumType);

    void deleteByTeamId(Long teamId);
}
