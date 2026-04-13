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
            @RequestParam("userId") Long userId,
            @RequestParam(value = "status", required = false) ReservationStatus status) {
        List<Reservation> reservations = reservationService.findByUserIdAndStatus(userId, status);
        return ResponseEntity.ok(reservations);
    }

    @PostMapping("/create")
    public ResponseEntity<Reservation> createReservation(
            // @AuthenticationPrincipal Users user,
            @RequestBody ReservationRequestDTO request) {
        Reservation createdReservation = reservationService.create(request);
        return ResponseEntity.ok(createdReservation);
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<Reservation> confirmPayment(
            @PathVariable("id") Long id,
            @RequestBody PaymentConfirmRequestDTO request) {
        // request에서 userId를 가져옵니다.
        Reservation confirmed = reservationService.confirmPayment(
            id,
            request.getUserId(),
            request.getImpUid(),
            request.getPayMethod()
        );
        return ResponseEntity.ok(confirmed);
    }

    @PostMapping("/confirm-by-code")
    public ResponseEntity<Reservation> confirmPaymentByCode(
            @RequestBody PaymentConfirmRequestDTO request) {
        
        // @AuthenticationPrincipal을 제거하고 request의 userId를 직접 사용
        Reservation confirmed = reservationService.confirmPaymentByCode(
            request.getMerchantUid(),
            request.getUserId(),
            request.getImpUid(),
            request.getPayMethod()
        );
        return ResponseEntity.ok(confirmed);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Reservation> cancelReservation(
            @PathVariable("id") Long id,
            @RequestParam("userId") Long userId) {
        Reservation cancelled = reservationService.cancelReservation(id, userId);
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

    // @GetMapping("")
    // public ResponseEntity<List<Reservation>> getReservationAll(){
    //     List<Reservation> reservations = reservationService.findAll();
    //     return ResponseEntity.ok(reservations);
    // }
}
