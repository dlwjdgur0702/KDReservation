package com.team_tree.urmole.interfaces.rest.stadium;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.service.StadiumService;
import com.team_tree.urmole.interfaces.dto.request.stadium.StadiumRequestDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/stadiums")
public class StadiumController {
    
    private final StadiumService stadiumService;

    @PostMapping
    public Stadium create(@RequestBody StadiumRequestDTO dto){

        return stadiumService.create(dto);
    }

    @PutMapping("/{id}")
    public Stadium update(@PathVariable Long id, @RequestBody StadiumRequestDTO dto){

        return stadiumService.update(id, dto);
    }

    @GetMapping("/{id}")
    public Stadium findById(@PathVariable Long id){

        return stadiumService.findById(id);
    }

    @GetMapping
    public List<Stadium> findAll(){
        
        return stadiumService.findAll();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){

        stadiumService.delete(id);
    }

}
