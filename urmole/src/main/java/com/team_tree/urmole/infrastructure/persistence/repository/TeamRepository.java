package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.team.repository.CustomTeamRepository;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;

public interface TeamRepository extends JpaRepository<TeamEntity, Long>, CustomTeamRepository {
    // @Query("select distinct t from Team t join fetch t.stadiumTeams st join fetch st.stadium s")
    // public List<Team> findAllWithStadiums();

    // @Query("select distinct t from Team t join fetch t.stadiumTeams st join fetch st.stadium s where t.id = :id")
    // public Optional<Team> findWithStadiumById(@Param("id") Long id);
}
