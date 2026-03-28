package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.domain.seat.model.SeatType;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;

public interface SeatRepository extends JpaRepository<SeatEntity, Long> {

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    List<SeatEntity> findBySectionIdOrderByRowYAscColXAsc(Long sectionId);

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    Optional<SeatEntity> findBySectionIdAndRowNameAndSeatNumber(Long sectionId, String rowLabel, Integer seatNumber);

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    List<SeatEntity> findAll();

    void deleteByRowNameAndSectionId(String rowName, Long id);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    @Query("DELETE FROM SeatEntity s WHERE s.section.id = :sectionId")
    void deleteBySectionId(@Param("sectionId") Long sectionId);

    // 좌석 중복 확인
    boolean existsBySectionIdAndRowNameAndSeatNumber(Long sectionId, String rowName, Integer seatNumber);

    @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.stadium.id = :stadiumId AND s.seatType = :seatType")
    long countByStadiumIdAndSeatType(@Param("stadiumId") Long stadiumId, @Param("seatType") SeatType seatType); // 좌석 합산
                                                                                                                // 메소드

    // @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.stadium.id = :stadiumId")
    // long countByStadiumId(@Param("stadiumId") Long stadiumId);

    @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.stadium.id = :stadiumId")
    long countByStadiumId(@Param("stadiumId") Long stadiumId);

    @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.id = :sectionId")
    long countBySectionId(@Param("sectionId") Long sectionId);
}