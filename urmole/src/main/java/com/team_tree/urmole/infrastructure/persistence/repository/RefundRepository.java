package com.team_tree.urmole.infrastructure.persistence.repository;

import com.team_tree.urmole.infrastructure.persistence.entity.RefundEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RefundRepository extends JpaRepository<RefundEntity, Long> {
    List<RefundEntity> findByPaymentId(Long paymentId);
}
