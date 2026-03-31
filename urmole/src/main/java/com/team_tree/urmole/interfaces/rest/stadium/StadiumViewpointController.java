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

import com.team_tree.urmole.domain.stadium.model.StadiumViewpoint;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumViewpointService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/stadium-viewpoints")
public class StadiumViewpointController {
    
    private final StadiumViewpointService stadiumViewpointService;

    @PostMapping
    public ResponseEntity<StadiumViewpoint> create(@RequestBody StadiumViewpoint stadiumViewpoint) {
        return ResponseEntity.ok(stadiumViewpointService.create(stadiumViewpoint));
    }


    @GetMapping("/{id}")
    public ResponseEntity<StadiumViewpoint> findById(@PathVariable Long id) {
        return ResponseEntity.ok(stadiumViewpointService.findById(id));
    }


    @PutMapping("/{id}")
    public ResponseEntity<StadiumViewpoint> update(
            @PathVariable Long id, 
            @RequestBody StadiumViewpoint stadiumViewpoint) {
        return ResponseEntity.ok(stadiumViewpointService.update(id, stadiumViewpoint));
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        stadiumViewpointService.delete(id);
        return ResponseEntity.noContent().build();
    }
}