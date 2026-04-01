package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;

public interface StadiumTeamRepository extends JpaRepository<StadiumTeamEntity, Long> {

    
    List<StadiumTeamEntity> findAllByTeamIdOrderByStadiumNameAsc(Long teamId);

    // 중복 등록 확인용
    Optional<StadiumTeamEntity> findByTeamIdAndStadiumId(Long teamId, Long stadiumId);

    void deleteByTeamId(Long teamId);
}
