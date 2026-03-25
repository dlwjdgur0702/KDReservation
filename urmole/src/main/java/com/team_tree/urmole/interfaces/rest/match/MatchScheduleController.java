package com.team_tree.urmole.interfaces.rest.match;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.match.model.MatchSchedule;
import com.team_tree.urmole.domain.match.service.interfaces.MatchScheduleService;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.ScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/matches/schedules")
@RequiredArgsConstructor
public class MatchScheduleController {
    private final MatchScheduleService matchScheduleService;
    /*
     * Feature for ADMIN
     */
    @GetMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public PageResponseDTO<MatchSchedule> search(@ModelAttribute ScheduleSearchDTO searchDTO,
            @ModelAttribute PageRequestDTO pageRequestDTO) {
        return matchScheduleService.search(searchDTO, pageRequestDTO);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MatchSchedule> findOne(@PathVariable("id") Long id) {
        return ResponseEntity.ok(matchScheduleService.findOne(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Long> create(@Valid @RequestBody ScheduleCreateDTO createDTO) {
        return ResponseEntity.ok(matchScheduleService.create(createDTO));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<MatchSchedule> update(
            @PathVariable("id") Long id,
            @Valid @RequestBody MatchScheduleUpdateDTO updateDTO) {
        return ResponseEntity.ok(matchScheduleService.update(id, updateDTO));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        matchScheduleService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /*
     * Feature for User
     */
    
}
