package com.team_tree.urmole.interfaces.rest.team;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateReqDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
public class TeamController {
    private final TeamService teamService;

    @GetMapping
    public List<TeamWithStadiumRespDTO> findAll() {
        return teamService.findAll();
    }

    @GetMapping("/{id}")
    public TeamWithStadiumRespDTO findWithStadiumById(@PathVariable Long id) {
        return teamService.findWithStadiumsById(id);
    }

    @PostMapping
    public TeamWithStadiumRespDTO create(@Valid @RequestBody TeamCreateReqDTO dto) {
        return teamService.createWithStadium(dto);
    }

    @PatchMapping("/{id}")
    public TeamRespDTO update(@PathVariable Long id, @Valid @RequestBody TeamUpdateReqDTO dto) {
        return teamService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        teamService.delete(id);
    }
}
