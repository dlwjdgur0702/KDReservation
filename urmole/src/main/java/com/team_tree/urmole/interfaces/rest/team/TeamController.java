package com.team_tree.urmole.interfaces.rest.team;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.stadium_team.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.stadium_team.StadiumTeamReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
public class TeamController {
    private final TeamService teamService;
    private final StadiumTeamService stadiumTeamService;

    @GetMapping
    public List<TeamWithStadiumRespDTO> findAll() {
        return teamService.findAll();
    }

    @GetMapping("without")
    public List<TeamRespDTO> findAllWithoutStadiums() {
        return teamService.findAllWithoutStadiums();
    }

    @GetMapping("/{id}")
    public TeamWithStadiumRespDTO findWithStadiumById(@PathVariable("id") Long id) {
        return teamService.findWithStadiumsById(id);
    }

    @PostMapping
    public void create(@Valid @RequestBody TeamRequestDTO dto) {
        teamService.create(dto);
    }

    @PutMapping("/{id}")
    public void update(@PathVariable("id") Long id, @Valid @RequestBody TeamRequestDTO dto) {
        teamService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") Long id) {
        teamService.delete(id);
    }

    @PostMapping("/{teamId}/stadiums/{stadiumId}")
    public void registerStadiumTeams(@PathVariable("teamId") Long teamId, @PathVariable("stadiumId") Long stadiumId,
            @RequestBody StadiumTeamReqDTO dto) {
        stadiumTeamService.create(teamId, stadiumId, dto.getIsHome(), dto.getPriority());
    }

    @PutMapping("/stadiums/{id}")
    public void updateStadiumTeams(@PathVariable("id") String id, @RequestBody StadiumTeamReqDTO dto) {
        stadiumTeamService.update(Long.valueOf(id), dto);
    }

    @DeleteMapping("/stadiums/{id}")
    public void deleteStadiumTeams(@PathVariable("id") Long id) {
        stadiumTeamService.delete(id);
    }
}
