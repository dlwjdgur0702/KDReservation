package com.team_tree.urmole.domain.team.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.team_tree.urmole.domain.team.model.Team;


public interface TeamRepository extends JpaRepository<Team, Long>, CustomTeamRepository {
    // @Query("select distinct t from Team t join fetch t.stadiumTeams st join fetch st.stadium s")
    // public List<Team> findAllWithStadiums();

    // @Query("select distinct t from Team t join fetch t.stadiumTeams st join fetch st.stadium s where t.id = :id")
    // public Optional<Team> findWithStadiumById(@Param("id") Long id);
}