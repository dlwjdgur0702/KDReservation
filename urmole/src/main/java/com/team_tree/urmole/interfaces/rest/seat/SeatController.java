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

import com.team_tree.urmole.domain.seat.service.SeatService;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRowRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatResponseDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seats")
public class SeatController {

    private final SeatService seatService;

    @PostMapping
    public SeatResponseDTO create(@RequestBody SeatRequestDTO dto){

        return seatService.create(dto);
    }

    @PostMapping("/row")
    public List<SeatResponseDTO> createRowSeats(@RequestBody SeatRowRequestDTO dto){

        return seatService.createRowSeats(dto);
    }

    @PutMapping("/{id}")
    public SeatResponseDTO update(@PathVariable Long id, @RequestBody SeatRequestDTO dto){

        return seatService.update(id, dto);
    }

    @GetMapping("/{id}")
    public SeatResponseDTO findById(@PathVariable Long id){

        return seatService.findById(id);
    }
    
    @GetMapping
    public List<SeatResponseDTO> findAll(){
        
        return seatService.findAll();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){

        seatService.delete(id);
    }

    @DeleteMapping("/row/{id}")
    public void deleteRowSeats(@PathVariable("id") Long id, @RequestBody SeatRequestDTO dto){

        seatService.deleteRowSeats(dto.getRowName(), id);
    }

}
