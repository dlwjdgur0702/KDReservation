package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.infrastructure.persistence.entity.StadiumViewpointEntity;

public interface StadiumViewpointRepository extends JpaRepository<StadiumViewpointEntity, Long> {

    boolean existsBySeatId(Long seatId);

    @Modifying
    @Query("DELETE FROM StadiumViewpointEntity v WHERE v.seat.section.id = :sectionId")
    void deleteBySeatSectionId(@Param("sectionId") Long sectionId);
    
}
