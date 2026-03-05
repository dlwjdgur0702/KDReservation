package com.team_tree.urmole.interfaces.rest.team;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
public class TeamController {
    private final TeamService teamService;

    @GetMapping("/")
    public PageResponseDTO<TeamRespDTO> findAll(PageRequestDTO dto) {
        return teamService.findAll(dto);
    }

    @GetMapping("/{id}")
    public TeamRespDTO findById(@PathVariable Long id) {
        return teamService.findById(id);
    }

    @PostMapping("/")
    public TeamRespDTO create(@Valid @RequestBody TeamCreateDTO dto) {
        return teamService.create(dto);
    }

    @PatchMapping("/{id}")
    public TeamRespDTO update(@PathVariable Long id, @Valid @RequestBody TeamUpdateDTO dto) {
        return teamService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        teamService.delete(id);
    }
}
