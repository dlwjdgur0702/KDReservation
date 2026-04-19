package com.team_tree.urmole.infrastructure.persistence.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.team_tree.urmole.domain.user.model.Role;
import com.team_tree.urmole.domain.user.repository.UserCustomRepository;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;



public interface UsersRepository extends JpaRepository<UsersEntity, Long>, UserCustomRepository {
    // TODO: findByEmail 개선 테스트 진행 바람.
    // @Query("SELECT u FROM UsersEntity u JOIN u.roles r WHERE u.delFlag = false AND u.email = :email")
    // Optional<UsersEntity> findByEmail(@Param("email") String email);

    Optional<UsersEntity> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM UsersEntity u WHERE u.phone = :phone")
    boolean existsByPhone(@Param("phone") String phone);

    boolean existsByNameAndPhone(String name, String phone);

    @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM UsersEntity u JOIN u.roles r WHERE u.email = :email AND r = :role")
    boolean existsByEmailAndRole(@Param("email") String email, @Param("role") Role role);
}
