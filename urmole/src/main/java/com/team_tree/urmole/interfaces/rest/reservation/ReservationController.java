package com.team_tree.urmole.interfaces.rest.reservation;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.payment.model.Payment;
import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;
import com.team_tree.urmole.domain.user.model.Users;
import com.team_tree.urmole.interfaces.dto.request.PaymentConfirmRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    @GetMapping
    public ResponseEntity<List<Reservation>> getMyReservations(
            @AuthenticationPrincipal Users user,
            @RequestParam(value = "status", required = false) ReservationStatus status) {
        List<Reservation> reservations = reservationService.findByUserIdAndStatus(user.getId(), status);
        return ResponseEntity.ok(reservations);
    }

    @PostMapping("/create")
    public ResponseEntity<Reservation> createReservation(
            @AuthenticationPrincipal Users user,
            @RequestBody ReservationRequestDTO request) {
        Reservation createdReservation = reservationService.create(request, user.getId());
        return ResponseEntity.ok(createdReservation);
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<Reservation> confirmPayment(
            @AuthenticationPrincipal Users user,
            @PathVariable("id") Long id,
            @RequestBody PaymentConfirmRequestDTO request) {
        Reservation confirmed = reservationService.confirmPayment(
            id,
            user.getId(),
            request.getImpUid(),
            request.getPayMethod()
        );
        return ResponseEntity.ok(confirmed);
    }

    @PostMapping("/confirm-by-code")
    public ResponseEntity<Reservation> confirmPaymentByCode(
            @AuthenticationPrincipal Users user,
            @RequestBody PaymentConfirmRequestDTO request) {
        Reservation confirmed = reservationService.confirmPaymentByCode(
            request.getMerchantUid(), // Reservation Code
            user.getId(),
            request.getImpUid(),
            request.getPayMethod()
        );
        return ResponseEntity.ok(confirmed);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Reservation> cancelReservation(
            @AuthenticationPrincipal Users user,
            @PathVariable("id") Long id) {
        Reservation cancelled = reservationService.cancelReservation(id, user.getId());
        return ResponseEntity.ok(cancelled);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReservation(@PathVariable("id") Long id) {
        reservationService.delete(id);
        return ResponseEntity.ok().build();
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Reservation> updateReservation(@PathVariable("id") Long id, @RequestBody Reservation reservation) {
        Reservation updatedReservation = reservationService.update(id, reservation);
        return ResponseEntity.ok(updatedReservation);
    }

    @GetMapping("/{id}")
    public ResponseEntity<List<Reservation>> getReservationById(@PathVariable("id") Long id){
        List<Reservation> reservations = reservationService.findById(id);
        return ResponseEntity.ok(reservations);
    }

}
