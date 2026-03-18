package com.team_tree.urmole.interfaces.rest.seat;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.seat.service.SeatSectionService;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatSectionRepuestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatSectionResponseDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seatsections")
public class SeatSectionController {

    private final SeatSectionService seatSectionService;

    @PostMapping
    public SeatSectionResponseDTO create(@RequestBody SeatSectionRepuestDTO dto){

        return seatSectionService.create(dto);
    }

    @PutMapping("/{id}")
    public SeatSectionResponseDTO update(@PathVariable("id") Long id, @RequestBody SeatSectionRepuestDTO dto){

        return seatSectionService.update(id, dto);
    }

    @GetMapping("/{id}")
    public SeatSectionResponseDTO findById(@PathVariable("id") Long id){

        return seatSectionService.findById(id);
    }
    
    @GetMapping
    public List<SeatSectionResponseDTO> findAll(){
        
        return seatSectionService.findAll();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") Long id){

        seatSectionService.delete(id);
    }

    @GetMapping("/stadium/{stadiumId}")
    public List<SeatSectionResponseDTO> findByStadiumId(@PathVariable("stadiumId") Long stadiumId) {
        return seatSectionService.findByStadiumId(stadiumId);
}

}
