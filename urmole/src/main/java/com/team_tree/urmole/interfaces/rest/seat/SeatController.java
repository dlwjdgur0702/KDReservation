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

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.service.interfaces.SeatService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seats")
public class SeatController {

    private final SeatService seatService;

    @PostMapping
    public Seat create(@RequestBody Seat seat) {
        return seatService.create(seat);
    }

    @PostMapping("/row")
    public List<Seat> createRowSeats(@RequestBody Seat seat) {

        return seatService.createRowSeats(seat);
    }

    @PutMapping("/{id}")
    public Seat update(@PathVariable("id") Long id, @RequestBody Seat seat) {

        return seatService.update(id, seat);
    }

    @GetMapping("/{id}")
    public Seat findById(@PathVariable("id") Long id) {

        return seatService.findById(id);
    }

    @GetMapping
    public List<Seat> findAll() {

        return seatService.findAll();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") Long id) {

        seatService.delete(id);
    }

    @DeleteMapping("/row/{id}")
    public void deleteRowSeats(@PathVariable("id") Long id, @RequestBody Seat seat) {

        seatService.deleteRowSeats(seat.getRowName(), id);
    }

}
