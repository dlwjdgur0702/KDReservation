package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.stadium.repository.StadiumCustomRepository;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;

public interface StadiumRepository extends JpaRepository<StadiumEntity, Long>, StadiumCustomRepository {

    // 삭제되지 않은 구장만 리스트로 가져오기
    List<StadiumEntity> findAllByDelFlagFalse();

    // 삭제되지 않은 특정 구장 가져오기
    Optional<StadiumEntity> findByIdAndDelFlagFalse(Long id);

}