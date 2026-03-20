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

import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatSectionService;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatSectionRepuestDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seatsections")
public class SeatSectionController {

    private final SeatSectionService seatSectionService;

    @PostMapping
    public SeatSection create(@RequestBody SeatSectionRepuestDTO dto) {
        return seatSectionService.create(dto);
    }

    @PutMapping("/{id}")
    public SeatSection update(@PathVariable("id") Long id, @RequestBody SeatSectionRepuestDTO dto) {
        return seatSectionService.update(id, dto);
    }

    @GetMapping("/{id}")
    public SeatSection findByIdWithStadium(@PathVariable("id") Long id) {
        return seatSectionService.findByIdWithStadium(id);
    }

    @GetMapping
    public List<SeatSection> findAllWithStadium() {
        return seatSectionService.findAllWithStadium();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") Long id) {
        seatSectionService.delete(id);
    }

    @GetMapping("/stadiums/{stadiumId}")
    public List<SeatSection> findByStadiumId(@PathVariable("stadiumId") Long stadiumId) {
        return seatSectionService.findByStadiumId(stadiumId);
    }

}
