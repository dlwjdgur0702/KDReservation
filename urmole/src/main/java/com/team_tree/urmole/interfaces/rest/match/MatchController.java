package com.team_tree.urmole.interfaces.rest.match;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;




@RestController
@Log4j2
@RequiredArgsConstructor
@RequestMapping("/api/matches")
public class MatchController {
    private final MatchService matchService;
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Match> findById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(matchService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Match> findByTeamsAndStadiumOrCreate(@RequestParam("homeTeamId") Long homeId, @RequestParam("awayTeamId") Long awayId, @RequestParam("stadiumId") Long stadiumId) {
        return ResponseEntity.ok(matchService.findByTeamsAndStadiumOrCreate(homeId, awayId, stadiumId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Match> update(@PathVariable("id") Long matchId, @RequestBody MatchUpdateDTO dto) {
        return ResponseEntity.ok(matchService.update(matchId, dto));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<String> delete(@PathVariable("id") Long matchId) {
        matchService.delete(matchId);
        return ResponseEntity.ok("Match deleted");
    }
}
