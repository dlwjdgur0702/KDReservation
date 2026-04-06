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
    @Query("SELECT s FROM SeatEntity s LEFT JOIN FETCH s.viewpoints WHERE s.id = :seatId")
    Optional<SeatEntity> findByIdWithViewpoints(@Param("seatId") Long seatId);

    @EntityGraph(attributePaths = { "section", "section.stadium", "viewpoints" })
    List<SeatEntity> findBySectionIdOrderByRowYAscColXAsc(Long sectionId);

    List<SeatEntity> findBySectionIdAndRowNameOrderByRowYAscColXAsc(Long sectionId, String rowName);

    @EntityGraph(attributePaths = { "section", "section.stadium" })
    List<SeatEntity> findAll();

    @Query("DELETE FROM SeatEntity s WHERE s.section.id = :sectionId")
    void deleteBySectionId(@Param("sectionId") Long sectionId);

    void deleteBySectionIdAndRowName(Long sectionId, String rowName);

    // 좌석 중복 확인
    boolean existsBySectionIdAndRowNameAndSeatNumber(Long sectionId, String rowName, Integer seatNumber);

    @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.stadium.id = :stadiumId AND s.seatType = :seatType")
    long countByStadiumIdAndSeatType(@Param("stadiumId") Long stadiumId, @Param("seatType") SeatType seatType); // 좌석 합산

    // @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.stadium.id = :stadiumId")
    // long countByStadiumId(@Param("stadiumId") Long stadiumId);

    @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.stadium.id = :stadiumId")
    long countByStadiumId(@Param("stadiumId") Long stadiumId);

    @Query("SELECT COUNT(s) FROM SeatEntity s WHERE s.section.id = :sectionId AND s.seatType = :seatType")
    long countBySectionId(@Param("sectionId") Long sectionId, @Param("seatType") SeatType seatType);
}