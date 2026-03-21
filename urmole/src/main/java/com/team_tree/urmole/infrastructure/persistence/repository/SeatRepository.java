package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;

public interface SeatRepository extends JpaRepository<SeatEntity, Long> {

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    List<SeatEntity> findBySectionIdOrderByRowYAscColXAsc(Long sectionId);

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    Optional<SeatEntity> findBySectionIdAndRowNameAndSeatNumber(Long sectionId, String rowLabel, Integer seatNumber);

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    List<SeatEntity> findAll();

    void deleteByRowNameAndSectionId(String rowName, Long id);

    // 좌석 중복 확인
    boolean existsBySectionIdAndRowNameAndSeatNumber(Long sectionId, String rowName, Integer seatNumber);

    // 특정 구역의 마지막 행 번호를 가져오기
    @Query("SELECT MAX(s.rowY) FROM SeatEntity s WHERE s.section.id = :sectionId")
    Integer findMaxRowYBySectionId(@Param("sectionId") Long sectionId);

    List<SeatEntity> findBySectionIdAndRowNameOrderByColXAsc(Long sectionId, String rowName);

}