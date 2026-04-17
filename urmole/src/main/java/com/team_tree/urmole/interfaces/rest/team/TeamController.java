package com.team_tree.urmole.interfaces.rest.team;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.team.TeamRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamStadiumAddedReqDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
@Log4j2
public class TeamController {
    private final TeamService teamService;

    @GetMapping
    public List<Team> findAll() {
        return teamService.findAll();
    }

    @GetMapping("/{id}")
    public Team findById(@PathVariable("id") Long id) {
        return teamService.findById(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public Team create(@Valid @RequestBody TeamRequestDTO dto) {
        return teamService.create(dto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public Team update(@PathVariable("id") Long id, @Valid @RequestBody TeamRequestDTO dto) {
        return teamService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public void delete(@PathVariable("id") Long id) {
        teamService.delete(id);
    }

    @PostMapping("/{teamId}/stadiums/{stadiumId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Team> addStadiums(@PathVariable("teamId") Long teamId, @PathVariable("stadiumId") Long stadiumId, @RequestBody TeamStadiumAddedReqDTO stadium) {
        Team team = teamService.addStadiums(teamId, stadiumId, stadium);
        return ResponseEntity.ok(team);
    }

    @DeleteMapping("/{teamId}/stadiumteams/{stadiumTeamId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Team> removeStadium(@PathVariable("teamId") Long teamId, @PathVariable("stadiumTeamId") Long stadiumTeamId) {
        Team team = teamService.removeStadium(teamId, stadiumTeamId);
        return ResponseEntity.ok(team);
    }

    @PostMapping("/{id}/logo")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Team> addLogo(@PathVariable("id") Long id, @RequestParam("file") MultipartFile file) {
        Team team = teamService.addLogo(id, file);
        return ResponseEntity.ok(team);
    }

    @PutMapping("/{id}/logo")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Team> updateLogo(@PathVariable("id") Long id, @RequestParam("file") MultipartFile file) {
        Team team = teamService.updateLogo(id, file);
        return ResponseEntity.ok(team);
    }

    @DeleteMapping("/{id}/logo")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Team> deleteLogo(@PathVariable("id") Long id) {
        Team team = teamService.deleteLogo(id);
        return ResponseEntity.ok(team);
    }

    @GetMapping("my")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Team> getMyTeam() {
        return ResponseEntity.ok(teamService.findMyTeam());
    }
}
