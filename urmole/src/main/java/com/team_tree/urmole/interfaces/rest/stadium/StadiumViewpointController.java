package com.team_tree.urmole.interfaces.rest.stadium;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumViewpointService;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumViewpointRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumViewpointResponseDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/stadium-viewpoints") // 컨벤션에 맞춰 케밥 케이스로 살짝 조정했습니다.
public class StadiumViewpointController {
    
    private final StadiumViewpointService stadiumViewpointService;

    // 1. 시야 정보 등록
    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<StadiumViewpointResponseDTO> create(@RequestBody StadiumViewpointRequestDTO dto) {
        StadiumViewpointResponseDTO response = stadiumViewpointService.create(dto);
        return ResponseEntity.ok(response);
    }

    // 2. 시야 정보 수정
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<StadiumViewpointResponseDTO> update(@PathVariable Long id, @RequestBody StadiumViewpointRequestDTO dto) {
        StadiumViewpointResponseDTO response = stadiumViewpointService.update(id, dto);
        return ResponseEntity.ok(response);
    }

    // 3. 시야 정보 상세 조회
    @GetMapping("/{id}")
    public ResponseEntity<StadiumViewpointResponseDTO> findById(@PathVariable Long id) {
        StadiumViewpointResponseDTO response = stadiumViewpointService.findById(id);
        return ResponseEntity.ok(response);
    }

    // 4. 시야 정보 삭제
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        stadiumViewpointService.delete(id);
        return ResponseEntity.ok().build();
    }
}