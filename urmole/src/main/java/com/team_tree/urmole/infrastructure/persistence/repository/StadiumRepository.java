package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;

public interface StadiumRepository extends JpaRepository<StadiumEntity, Long> {

}