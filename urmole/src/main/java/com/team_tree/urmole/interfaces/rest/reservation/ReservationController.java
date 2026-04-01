// package com.team_tree.urmole.interfaces.rest.reservation;

// import java.util.List;

// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.DeleteMapping;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.PathVariable;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.PutMapping;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RestController;

// import com.team_tree.urmole.domain.reservation.model.Reservation;
// import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;

// import lombok.RequiredArgsConstructor;

// @RestController
// @RequiredArgsConstructor
// @RequestMapping("/api/reservations")
// public class ReservationController {

//     private final ReservationService reservationService;

//     @GetMapping
//     public ResponseEntity<List<Reservation>> getAllReservations() {
//         List<Reservation> reservations = reservationService.findAll();
//         return ResponseEntity.ok(reservations);
//     }

//     @PostMapping("/create")
//     public ResponseEntity<Reservation> createReservation(Reservation reservation) {

//         Reservation createdReservation = reservationService.create(reservation);
//         return ResponseEntity.ok(createdReservation);
//     }

//     @DeleteMapping("/delete/{id}")
//     public ResponseEntity<Void> deleteReservation(@PathVariable("id") Long id) {
//         reservationService.delete(id);
//         return ResponseEntity.ok().build();
//     }
    
//     @PutMapping("/update/{id}")
//     public ResponseEntity<Reservation> updateReservation(@PathVariable("id") Long id, Reservation reservation) {
//         Reservation updatedReservation = reservationService.update(id, reservation);
//         return ResponseEntity.ok(updatedReservation);
//     }

//     @GetMapping("/{id}")
//     public ResponseEntity<List<Reservation>> getReservationById(@PathVariable("id") Long id){
//         List<Reservation> reservations = reservationService.findById(id);
//         return ResponseEntity.ok(reservations);
//     }

// }
