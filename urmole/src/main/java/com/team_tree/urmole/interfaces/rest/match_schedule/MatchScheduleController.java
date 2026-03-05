package com.team_tree.urmole.interfaces.rest.match_schedule;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.match_schedule.model.MatchSchedule;
import com.team_tree.urmole.domain.match_schedule.service.MatchScheduleService;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleSearchDTO;
import com.team_tree.urmole.interfaces.dto.request.match_schedule.MatchScheduleUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match_schedule.MatchScheduleRespDTO;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;




@RestController
@RequestMapping("/api/schedules")
@RequiredArgsConstructor
public class MatchScheduleController {
    private final MatchScheduleService matchScheduleService;

    @GetMapping("/")
    public PageResponseDTO<MatchScheduleRespDTO> search(@RequestParam(required = false) MatchScheduleSearchDTO searchDTO, PageRequestDTO pageRequestDTO) {
        return matchScheduleService.search(searchDTO, pageRequestDTO);
    }
    
    @GetMapping("/{id}")
    public MatchScheduleRespDTO findOne(@PathVariable("id") Long id) {
        return matchScheduleService.findOne(id);
    }
    
    @PostMapping("/")
    public MatchScheduleRespDTO create(@Valid @RequestBody MatchScheduleCreateDTO createDTO) {
        return matchScheduleService.create(createDTO);
    }
    

    @PutMapping("/{id}")
    public MatchScheduleRespDTO update(@PathVariable("id") Long id, @Valid @RequestBody MatchScheduleUpdateDTO updateDTO) {
        return matchScheduleService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") Long id) {
        matchScheduleService.delete(id);
    }
}
