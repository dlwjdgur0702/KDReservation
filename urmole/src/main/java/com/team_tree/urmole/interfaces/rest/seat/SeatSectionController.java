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

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seatsections")
public class SeatSectionController {

    private final SeatSectionService seatSectionService;

    @PostMapping
    public SeatSection create(@RequestBody SeatSection seatSection) {
        return seatSectionService.create(seatSection);
    }

    @PutMapping("/{id}")
    public SeatSection update(@PathVariable("id") Long id, @RequestBody SeatSection seatSection) {
        return seatSectionService.update(id, seatSection);
    }

    @GetMapping("/{id}")
    public SeatSection findById(@PathVariable("id") Long id) {
        return seatSectionService.findByIdWithStadium(id);
    }

    @GetMapping("/stadium/{stadiumId}")
    public List<SeatSection> findByStadium(@PathVariable("stadiumId") Long stadiumId) {
        return seatSectionService.findByStadiumId(stadiumId);
    }

}
