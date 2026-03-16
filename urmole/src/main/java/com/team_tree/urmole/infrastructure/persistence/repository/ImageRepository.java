package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.infrastructure.persistence.entity.ImageEntity;

public interface ImageRepository extends JpaRepository<ImageEntity, Long>{
    public Optional<ImageEntity> findByStoredName(String storedName);
    public void deleteByStoredName(String storedName);
}
