package com.team_tree.urmole.interfaces.rest.reservation;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.team_tree.urmole.domain.reservation.model.Reservation;
import com.team_tree.urmole.domain.reservation.model.ReservationStatus;
import com.team_tree.urmole.domain.reservation.service.interfaces.ReservationService;
import com.team_tree.urmole.interfaces.dto.request.PaymentConfirmRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.reservation.ReservationRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.reservation.ReservationResponseDTO;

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
            @RequestBody ReservationRequestDTO request) {
        Reservation createdReservation = reservationService.create(request);
        return ResponseEntity.ok(createdReservation);
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<Reservation> confirmPayment(
            @PathVariable("id") Long id,
            @RequestBody PaymentConfirmRequestDTO request) {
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
    public ResponseEntity<ReservationResponseDTO> getReservationById(@PathVariable("id") Long id){
        ReservationResponseDTO reservation = reservationService.findByIdAsDTO(id);
        return ResponseEntity.ok(reservation);
    }

    @GetMapping("/admin/all")
    public ResponseEntity<Page<ReservationResponseDTO>> getAllReservations(
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "term", required = false) String term,
            @RequestParam(value = "date", required = false) String date,
            @RequestParam(value = "status", required = false) ReservationStatus status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        
        // 검색 필터 적용 (서비스 계층에 전달)
        Page<ReservationResponseDTO> reservations = reservationService.findAllWithFilters(category, term, date, status, pageable);
        return ResponseEntity.ok(reservations);
    }
}
