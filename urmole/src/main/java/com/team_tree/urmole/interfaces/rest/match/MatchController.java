package com.team_tree.urmole.interfaces.rest.match;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {
    private final MatchService matchService;

    @GetMapping
    public PageResponseDTO<MatchRespDTO> findAll(PageRequestDTO dto) {
        return matchService.findAll(dto);
    }

    @GetMapping("/search")
    public PageResponseDTO<MatchRespDTO> search(MatchSearchRequestDTO searchDTO, PageRequestDTO pageDTO) {
        return matchService.search(searchDTO, pageDTO);
    }

    @GetMapping("/{id}")
    public MatchRespDTO findById(@PathVariable Long id) {
        return matchService.findById(id);
    }

    @PostMapping
    public MatchRespDTO create(@Valid @RequestBody MatchCreateDTO dto) {
        return matchService.create(dto);
    }

    @PatchMapping("/{id}")
    public MatchRespDTO update(@PathVariable Long id, @Valid @RequestBody MatchUpdateDTO dto) {
        return matchService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        matchService.delete(id);
    }
}
