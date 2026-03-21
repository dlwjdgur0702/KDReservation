package com.team_tree.urmole.interfaces.rest.stadium;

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
@RequestMapping("/api/stadiumsViewpoint")   //임시로 설정
public class StadiumViewpointController {
    
    private final StadiumViewpointService stadiumViewpointService;

    @PostMapping
    public StadiumViewpointResponseDTO create(@RequestBody StadiumViewpointRequestDTO dto){

        return stadiumViewpointService.create(dto);
    }

    @PutMapping("/{id}")
    public StadiumViewpointResponseDTO update(@PathVariable Long id, @RequestBody StadiumViewpointRequestDTO dto){

        return stadiumViewpointService.update(id, dto);
    }

    @GetMapping("/{id}")
    public StadiumViewpointResponseDTO findById(@PathVariable Long id){
        
        return stadiumViewpointService.findById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){

        stadiumViewpointService.delete(id);
    }
}
