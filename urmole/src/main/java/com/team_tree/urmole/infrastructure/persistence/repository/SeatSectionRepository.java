package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;

public interface SeatSectionRepository extends JpaRepository<SeatSectionEntity, Long> {

    @EntityGraph(attributePaths = { "stadium", "seats" })
    List<SeatSectionEntity> findByStadiumId(Long stadiumId);

    @EntityGraph(attributePaths = { "stadium", "seats" })
    @Query("select ss from SeatSectionEntity ss join fetch ss.stadium s")
    List<SeatSectionEntity> findAllWithStadium();

    @EntityGraph(attributePaths = { "stadium", "seats" })
    @Query("select ss from SeatSectionEntity ss join fetch ss.stadium s where ss.id = :id")
    Optional<SeatSectionEntity> findByIdWithStadium(@Param("id") Long id);
    
}