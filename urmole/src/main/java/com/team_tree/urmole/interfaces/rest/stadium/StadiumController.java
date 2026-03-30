package com.team_tree.urmole.interfaces.rest.stadium;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.model.StadiumTeam;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumService;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumTeamService;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumCreateRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/stadiums")
public class StadiumController {
    
    private final StadiumService stadiumService;
    private final StadiumTeamService stadiumTeamService;

    // 1. 구장 등록
    @PostMapping
    public ResponseEntity<Long> create(@RequestBody StadiumCreateRequestDTO stadium) {
        return ResponseEntity.ok(stadiumService.registerStadium(stadium));
    }

    // 2. 구장 목록 조회 (구장 관리 첫 화면용)
    @GetMapping
    public ResponseEntity<List<Stadium>> list() {
        return ResponseEntity.ok(stadiumService.getAllStadiums());
    }

    // 3. 구장 상세 조회 (구구 상세 정보 화면용)
    @GetMapping("/{id}")
    public ResponseEntity<Stadium> detail(@PathVariable Long id) {
        return ResponseEntity.ok(stadiumService.getStadiumById(id));
    }

    // 4. 구장 정보 수정
    @PutMapping("/{id}")
    public ResponseEntity<Void> update(@PathVariable Long id, @RequestBody Stadium stadium) {
        stadiumService.updateStadium(id, stadium);
        return ResponseEntity.ok().build();
    }

    // 5. 구장 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        stadiumService.deleteStadium(id);
        return ResponseEntity.ok().build();
    }

    // 5-1. 마이팀의 기본 구장 조회 (우선순위 0번)
    @GetMapping("/my-team/default")
    public ResponseEntity<StadiumResponseDTO> getMyTeamDefaultStadium() {
        return ResponseEntity.ok(stadiumService.getMyTeamDefaultStadium());
    }

    @GetMapping("/my-team/list")
    public ResponseEntity<List<StadiumResponseDTO>> getMyTeamStadiums() {
        return ResponseEntity.ok(stadiumService.getMyTeamAllStadiums());
    }

    // 6. 팀에 구장 등록
    @PostMapping("/teams")
    public ResponseEntity<Void> registerStadiumToTeam(@RequestBody StadiumTeam stadiumTeam) {
       
        stadiumTeamService.registerStadiumToTeam(stadiumTeam); 
        return ResponseEntity.ok().build();
    }

    // 7. 특정 팀의 구장 목록 조회
    @GetMapping("/teams/{teamId}")
    public ResponseEntity<List<StadiumTeam>> getStadiumsByTeam(@PathVariable Long teamId) {
       
        return ResponseEntity.ok(stadiumTeamService.getStadiumsByTeam(teamId));
    }

    // 8. 팀에서 구장 연결 해제
    @DeleteMapping("/teams/{stadiumTeamId}")
    public ResponseEntity<Void> removeStadiumFromTeam(@PathVariable Long stadiumTeamId) {
        
        stadiumTeamService.removeStadiumFromTeam(stadiumTeamId);
        return ResponseEntity.ok().build();
    }
}
