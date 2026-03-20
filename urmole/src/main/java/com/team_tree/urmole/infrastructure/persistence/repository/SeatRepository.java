package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;

public interface SeatRepository extends JpaRepository<SeatEntity, Long> {

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    List<SeatEntity> findBySectionId(Long sectionId); // 특정 섹션에 속한 전체 좌석

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    @Query("select s from SeatEntity s join fetch s.section sec join fetch sec.stadium st")
    List<SeatEntity> findBySectionIdAndSeatNumber(Long sectionId, Integer seatNumber); // 특정 섹션에 속한 특정 좌석

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    @Query("select s from SeatEntity s join fetch s.section sec join fetch sec.stadium st")
    List<SeatEntity> findAll();

    void deleteByRowNameAndSectionId(String rowName, Long id);

    //좌석 중복 확인
    boolean existsBySectionIdAndRowNameAndSeatNumber(Long sectionId, String rowName, Integer seatNumber);

}